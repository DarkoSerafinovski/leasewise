import { Controller, Get, INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Public } from '../decorators/public.decorator';
import { JwtStrategy } from '../strategies/jwt.strategy';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { AUTH_COOKIE_NAME } from '../auth-cookie';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UserSession } from 'src/common/entities/user-session.entity';

const SECRET = 'test-secret';

@Controller('probe')
class ProbeController {
  @Public()
  @Get('public')
  publicRoute() {
    return 'ok';
  }

  @Get('open')
  openRoute() {
    return 'ok';
  }

  @Get('admin')
  @Roles('admin')
  adminRoute() {
    return 'ok';
  }
}

/** Boots the same APP_GUARD chain as AppModule (JWT first, then roles). */
describe('Global guards (JwtAuthGuard -> RolesGuard)', () => {
  let app: INestApplication<App>;
  let jwt: JwtService;
  const sessions = { findOne: jest.fn() };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          ignoreEnvFile: true,
          load: [() => ({ JWT_SECRET: SECRET })],
        }),
        PassportModule,
        JwtModule.register({ secret: SECRET }),
      ],
      controllers: [ProbeController],
      providers: [
        JwtStrategy,
        { provide: getRepositoryToken(UserSession), useValue: sessions },
        { provide: APP_GUARD, useClass: JwtAuthGuard },
        { provide: APP_GUARD, useClass: RolesGuard },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
    jwt = moduleRef.get(JwtService);
  });

  beforeEach(() => {
    sessions.findOne.mockResolvedValue({
      user: { id: 'u1', isActive: true, password_changed_at: null },
    });
  });

  afterAll(async () => {
    await app.close();
  });

  const session = (role: string) =>
    `${AUTH_COOKIE_NAME}=${jwt.sign({ sub: 'u1', email: 'u@test.rs', role, sid: 's1' })}`;

  it('@Public() route works without a token', async () => {
    await request(app.getHttpServer()).get('/probe/public').expect(200);
  });

  it('a Bearer header is no longer accepted (cookie only)', async () => {
    await request(app.getHttpServer())
      .get('/probe/open')
      .set('Authorization', `Bearer ${jwt.sign({ sub: 'u1', role: 'admin' })}`)
      .expect(401);
  });

  it('protected route without a token -> 401', async () => {
    await request(app.getHttpServer()).get('/probe/open').expect(401);
    await request(app.getHttpServer()).get('/probe/admin').expect(401);
  });

  it('route without @Roles is open to any authenticated user', async () => {
    await request(app.getHttpServer())
      .get('/probe/open')
      .set('Cookie', session('individual'))
      .expect(200);
  });

  it('@Roles("admin") rejects other roles with 403', async () => {
    await request(app.getHttpServer())
      .get('/probe/admin')
      .set('Cookie', session('business'))
      .expect(403);
  });

  it('a session from before a password change is rejected', async () => {
    const changedAt = (offsetMs: number) => ({
      user: {
        id: 'u1',
        isActive: true,
        password_changed_at: new Date(Date.now() + offsetMs),
      },
    });
    const open = () =>
      request(app.getHttpServer())
        .get('/probe/open')
        .set('Cookie', session('individual'));

    sessions.findOne.mockResolvedValue(changedAt(5_000));
    await open().expect(401);
    sessions.findOne.mockResolvedValue(changedAt(-5_000));
    await open().expect(200);
    // Odjavljen uređaj ili obrisan nalog.
    sessions.findOne.mockResolvedValue(null);
    await open().expect(401);
  });

  it('@Roles("admin") allows admin', async () => {
    await request(app.getHttpServer())
      .get('/probe/admin')
      .set('Cookie', session('admin'))
      .expect(200);
  });
});
