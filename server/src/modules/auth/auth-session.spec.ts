import { INestApplication, UnauthorizedException } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import {
  LOGIN_RATE_LIMIT,
  LoginController,
} from './features/login/login.controller';
import { LoginHandler } from './features/login/login.handler';
import { LogoutController } from './features/logout/logout.controller';
import { RefreshController } from './features/refresh/refresh.controller';
import { SessionsService } from '../sessions/sessions.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import {
  AUTH_COOKIE_NAME,
  extractJwtFromCookie,
  REFRESH_COOKIE_NAME,
} from './auth-cookie';
import type { Request } from 'express';

const loginResult = {
  tokens: {
    accessToken: 'signed.jwt.value',
    refreshToken: 'id.tajna',
    expiresAt: new Date('2027-01-05T10:00:00Z'),
  },
  user: { id: 'u1', email: 'u@test.rs', role: 'individual', name: 'Test' },
};

const sessions = { refresh: jest.fn(), end: jest.fn() };

async function buildApp(nodeEnv: string): Promise<INestApplication<App>> {
  const moduleRef = await Test.createTestingModule({
    imports: [
      ConfigModule.forRoot({
        ignoreEnvFile: true,
        load: [() => ({ NODE_ENV: nodeEnv })],
      }),
      ThrottlerModule.forRoot([LOGIN_RATE_LIMIT]),
    ],
    controllers: [LoginController, RefreshController, LogoutController],
    providers: [
      {
        provide: LoginHandler,
        useValue: { execute: jest.fn().mockResolvedValue(loginResult) },
      },
      { provide: SessionsService, useValue: sessions },
      // Same global guard as AppModule: login/logout must stay reachable.
      { provide: APP_GUARD, useClass: JwtAuthGuard },
    ],
  }).compile();

  const app = moduleRef.createNestApplication<INestApplication<App>>();
  await app.init();
  return app;
}

const setCookieOf = (
  res: request.Response,
  name = AUTH_COOKIE_NAME,
): string => {
  const header = res.headers['set-cookie'] as unknown as string[] | undefined;
  return (header ?? []).find((c) => c.startsWith(`${name}=`)) ?? '';
};

describe('Auth session (httpOnly cookie)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    app = await buildApp('development');
  });

  afterEach(async () => {
    await app.close();
  });

  const login = () =>
    request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'u@test.rs', password: 'lozinka123' });

  it('POST /auth/login sets an httpOnly cookie and does not return the JWT', async () => {
    const res = await login().expect(200);
    const cookie = setCookieOf(res);

    expect(cookie).toContain(`${AUTH_COOKIE_NAME}=signed.jwt.value`);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    expect(cookie).toMatch(/Path=\//);
    expect(cookie).toMatch(/Expires=Tue, 05 Jan 2027 10:00:00 GMT/);
    expect(cookie).not.toMatch(/Secure/i);
    expect(res.body).toEqual({ user: loginResult.user });
    expect(JSON.stringify(res.body)).not.toContain('signed.jwt.value');

    const refresh = setCookieOf(res, REFRESH_COOKIE_NAME);
    expect(refresh).toContain(`${REFRESH_COOKIE_NAME}=id.tajna`);
    expect(refresh).toMatch(/HttpOnly/i);
    expect(refresh).toMatch(/SameSite=Strict/i);
    expect(refresh).toMatch(/Path=\/auth;/);
  });

  const refresh = () =>
    request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Cookie', `${REFRESH_COOKIE_NAME}=id.stara`);

  it('POST /auth/refresh works without a JWT and replaces both cookies', async () => {
    sessions.refresh.mockResolvedValue(loginResult.tokens);
    const res = await refresh().expect(204);
    expect(sessions.refresh).toHaveBeenLastCalledWith('id.stara');
    expect(setCookieOf(res)).toContain('signed.jwt.value');
    expect(setCookieOf(res, REFRESH_COOKIE_NAME)).toContain('id.tajna');
  });

  it('a rejected refresh clears both cookies', async () => {
    sessions.refresh.mockRejectedValue(new UnauthorizedException());
    const res = await refresh().expect(401);
    expect(setCookieOf(res)).toMatch(/Expires=Thu, 01 Jan 1970/);
    expect(setCookieOf(res, REFRESH_COOKIE_NAME)).toMatch(
      /Path=\/auth; Expires=Thu, 01 Jan 1970/,
    );
  });

  it('a server error keeps the cookies, so the client can retry', async () => {
    sessions.refresh.mockRejectedValue(new Error('baza'));
    const res = await refresh().expect(500);
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('POST /auth/logout ends the session and clears the cookie (works without a JWT)', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Cookie', `${REFRESH_COOKIE_NAME}=id.tajna`)
      .expect(204);
    const cookie = setCookieOf(res);

    expect(sessions.end).toHaveBeenCalledWith('id.tajna');
    expect(cookie).toMatch(new RegExp(`^${AUTH_COOKIE_NAME}=;`));
    expect(cookie).toMatch(/Expires=Thu, 01 Jan 1970/);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/Path=\//);
  });

  it(`POST /auth/login is rate limited after ${LOGIN_RATE_LIMIT.limit} attempts`, async () => {
    for (let i = 0; i < LOGIN_RATE_LIMIT.limit; i++) {
      await login().expect(200);
    }
    await login().expect(429);
  });
});

describe('Auth cookie in production', () => {
  it('adds the Secure flag', async () => {
    const app = await buildApp('production');
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'u@test.rs', password: 'lozinka123' })
      .expect(200);
    expect(setCookieOf(res)).toMatch(/Secure/i);
    await app.close();
  });
});

describe('extractJwtFromCookie', () => {
  const req = (cookie?: string) => ({ headers: { cookie } }) as Request;

  it('reads the token among other cookies', () => {
    expect(extractJwtFromCookie(req('role=admin; token=abc.def; x=1'))).toBe(
      'abc.def',
    );
  });

  it('returns null without the cookie', () => {
    expect(extractJwtFromCookie(req())).toBeNull();
    expect(extractJwtFromCookie(req('role=admin'))).toBeNull();
    expect(extractJwtFromCookie(req('token='))).toBeNull();
  });

  it('does not match cookies that only end with the name', () => {
    expect(extractJwtFromCookie(req('xtoken=evil'))).toBeNull();
  });
});
