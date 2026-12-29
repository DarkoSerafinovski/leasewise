import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import type { FindOneByEmailHandler } from 'src/modules/users/features/findOneByEmail/find-one-by-email.handler';
import type { SessionsService } from 'src/modules/sessions/sessions.service';
import { LoginHandler } from './login.handler';

describe('LoginHandler', () => {
  const findByEmail = { execute: jest.fn() };
  const tokens = { accessToken: 'jwt' };
  const sessions = {
    start: jest.fn().mockResolvedValue(tokens),
    end: jest.fn(),
  };
  const handler = new LoginHandler(
    findByEmail as unknown as FindOneByEmailHandler,
    sessions as unknown as SessionsService,
  );
  const password = 'lozinka123';
  let password_hash: string;

  beforeAll(async () => {
    password_hash = await bcrypt.hash(password, 4);
  });

  const browser = { replacedToken: 'stari', device: 'Chrome, Mac' };

  beforeEach(() => jest.clearAllMocks());

  const user = (isActive: boolean) => ({
    id: 'u1',
    email: 'u@test.rs',
    role: 'individual',
    isActive,
    password_hash,
    individualProfile: { first_name: 'Pera', last_name: 'Peric' },
  });

  it('logs in an active user and ends the session it replaces', async () => {
    findByEmail.execute.mockResolvedValue(user(true));
    await expect(
      handler.execute({ email: 'u@test.rs', password }, browser),
    ).resolves.toMatchObject({ tokens, user: { id: 'u1' } });
    expect(sessions.end).toHaveBeenCalledWith('stari');
    expect(sessions.start).toHaveBeenCalledWith(user(true), 'Chrome, Mac');
  });

  it('rejects a deactivated user with 403', async () => {
    findByEmail.execute.mockResolvedValue(user(false));
    await expect(
      handler.execute({ email: 'u@test.rs', password }, browser),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(sessions.start).not.toHaveBeenCalled();
  });

  it('rejects a wrong password with 401 before checking status', async () => {
    findByEmail.execute.mockResolvedValue(user(false));
    await expect(
      handler.execute(
        { email: 'u@test.rs', password: 'pogresna-lozinka' },
        browser,
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
