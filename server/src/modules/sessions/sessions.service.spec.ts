import { Logger, UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import type { DataSource } from 'typeorm';
import { User, UserRole } from 'src/common/entities/user.entity';
import type { UserSession } from 'src/common/entities/user-session.entity';
import {
  REUSE_GRACE_MS,
  SESSION_IDLE_MS,
  SESSION_MAX_MS,
} from './refresh-token';
import { SessionsService } from './sessions.service';

const ID = '3f0c8f6e-2a53-4d0e-9a51-0d6f6c1f7a10';
const START = new Date('2026-12-29T10:00:00Z');

describe('SessionsService', () => {
  /** Jedan red tabele, dovoljan da se prati jedna prijava. */
  let row: UserSession | null;
  let isActive: boolean;
  const user = { id: 'u1', email: 'u@test.rs', role: UserRole.INDIVIDUAL };

  const manager = {
    create: (_: unknown, data: Partial<UserSession>) => data,
    save: (data: UserSession) => {
      row = { ...data, id: ID, created_at: data.created_at ?? new Date() };
      return Promise.resolve(row);
    },
    findOne: () => Promise.resolve(row && { ...row }),
    findOneBy: () => Promise.resolve({ ...user, isActive } as User),
    delete: jest.fn((_: unknown, where: object) => {
      if ('id' in where) row = null;
      return Promise.resolve();
    }),
  };
  const jwt = { sign: jest.fn().mockReturnValue('jwt') };
  const service = new SessionsService(
    {
      manager,
      transaction: (work: (m: typeof manager) => unknown) => work(manager),
    } as unknown as DataSource,
    jwt as unknown as JwtService,
  );
  const pass = (ms: number) => jest.setSystemTime(Date.now() + ms);
  const refresh = async (token: string) =>
    (await service.refresh(token)).refreshToken;

  beforeEach(() => {
    jest.useFakeTimers({ now: START });
    jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    row = null;
    isActive = true;
  });

  afterEach(() => jest.useRealTimers());

  it('čuva samo heš, a JWT vezuje za prijavu', async () => {
    const { refreshToken, expiresAt } = await service.start(user, null);
    expect(refreshToken.startsWith(`${ID}.`)).toBe(true);
    expect(JSON.stringify(row)).not.toContain(refreshToken.split('.')[1]);
    expect(expiresAt.getTime()).toBe(START.getTime() + SESSION_IDLE_MS);
    expect(jwt.sign).toHaveBeenLastCalledWith({
      sub: 'u1',
      email: 'u@test.rs',
      role: 'individual',
      sid: ID,
    });
  });

  it('svako obnavljanje daje nov token', async () => {
    const first = (await service.start(user, null)).refreshToken;
    pass(REUSE_GRACE_MS * 2);
    const second = await refresh(first);
    pass(REUSE_GRACE_MS * 2);
    const third = await refresh(second);
    expect(new Set([first, second, third]).size).toBe(3);
  });

  it('star token posle kratkog roka završava celu prijavu', async () => {
    const stolen = (await service.start(user, null)).refreshToken;
    const latest = await refresh(stolen);
    pass(REUSE_GRACE_MS + 1);
    await expect(service.refresh(stolen)).rejects.toThrow(
      UnauthorizedException,
    );
    await expect(service.refresh(latest)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('izgubljen odgovor ne odjavljuje korisnika', async () => {
    const first = (await service.start(user, null)).refreshToken;
    await refresh(first);
    pass(1_000);
    const retried = await refresh(first);
    pass(REUSE_GRACE_MS * 2);
    await expect(refresh(retried)).resolves.toBeDefined();
  });

  it('ponavljanje ne produžava kratak rok za zamenjen token', async () => {
    const first = (await service.start(user, null)).refreshToken;
    await refresh(first);
    pass(REUSE_GRACE_MS - 1);
    await refresh(first);
    pass(2);
    await expect(service.refresh(first)).rejects.toThrow(UnauthorizedException);
  });

  it('kada dvoje koristi isti token, prijava se završava', async () => {
    const shared = (await service.start(user, null)).refreshToken;
    const victim = await refresh(shared);
    await refresh(shared);
    await expect(service.refresh(victim)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(row).toBeNull();
  });

  it('ističe posle sedam dana bez korišćenja', async () => {
    const { refreshToken } = await service.start(user, null);
    pass(SESSION_IDLE_MS);
    await expect(service.refresh(refreshToken)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(row).toBeNull();
  });

  it('ističe najkasnije posle trideset dana i kada se stalno koristi', async () => {
    let tokens = await service.start(user, null);
    const lastDay = START.getTime() + SESSION_MAX_MS;
    while (Date.now() + SESSION_IDLE_MS / 2 < lastDay) {
      pass(SESSION_IDLE_MS / 2);
      tokens = await service.refresh(tokens.refreshToken);
    }
    expect(tokens.expiresAt.getTime()).toBe(lastDay);
    jest.setSystemTime(lastDay);
    await expect(service.refresh(tokens.refreshToken)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('odbija deaktiviran nalog', async () => {
    const { refreshToken } = await service.start(user, null);
    isActive = false;
    await expect(service.refresh(refreshToken)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(row).toBeNull();
  });

  it.each([null, '', 'nesto', `${ID}.kratko`])(
    'neispravan token (%s) se odbija bez upita',
    async (token) => {
      manager.delete.mockClear();
      await expect(service.refresh(token)).rejects.toThrow(
        UnauthorizedException,
      );
      await service.end(token);
      expect(manager.delete).not.toHaveBeenCalled();
    },
  );
});
