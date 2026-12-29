import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { User } from 'src/common/entities/user.entity';
import type { UserSession } from 'src/common/entities/user-session.entity';
import { Repository } from 'typeorm';
import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy', () => {
  const payload = {
    sub: 'u1',
    email: 'korisnik@primer.rs',
    role: 'individual',
    sid: 's1',
    iat: 1_000,
  };

  const findOne = jest.fn();
  const validate = (user: Partial<User> | null, sid = 's1') => {
    findOne.mockResolvedValue(user && { id: sid, user });
    return new JwtStrategy(
      { getOrThrow: () => 'tajna-za-test' } as unknown as ConfigService,
      { findOne } as unknown as Repository<UserSession>,
    ).validate({ ...payload, sid });
  };

  it('propušta aktivan nalog', async () => {
    await expect(
      validate({ id: 'u1', isActive: true, password_changed_at: null }),
    ).resolves.toEqual({
      userId: 'u1',
      email: 'korisnik@primer.rs',
      role: 'individual',
      sessionId: 's1',
    });
  });

  it('odbija deaktiviran nalog iako sesija još traje', async () => {
    await expect(
      validate({ id: 'u1', isActive: false, password_changed_at: null }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('odbija JWT bez prijave i ne traži je u bazi', async () => {
    findOne.mockClear();
    await expect(
      validate({ id: 'u1', isActive: true, password_changed_at: null }, ''),
    ).rejects.toThrow(UnauthorizedException);
    expect(findOne).not.toHaveBeenCalled();
  });

  it('odbija obrisanu prijavu ili nalog', async () => {
    await expect(validate(null)).rejects.toThrow(UnauthorizedException);
  });

  it('odbija sesiju stariju od promene lozinke, a novu propušta', async () => {
    const changedAt = (seconds: number) => ({
      id: 'u1',
      isActive: true,
      password_changed_at: new Date(seconds * 1000),
    });
    await expect(validate(changedAt(1_001))).rejects.toThrow(
      UnauthorizedException,
    );
    await expect(validate(changedAt(1_000))).resolves.toBeDefined();
  });
});
