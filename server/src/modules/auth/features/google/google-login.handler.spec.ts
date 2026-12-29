import type { DataSource } from 'typeorm';
import { AccountToken } from 'src/common/entities/account-token.entity';
import { User, UserRole } from 'src/common/entities/user.entity';
import type { SessionsService } from 'src/modules/sessions/sessions.service';
import { GoogleLoginHandler } from './google-login.handler';

describe('GoogleLoginHandler', () => {
  const getOne = jest.fn();
  const query = {
    addSelect: () => query,
    leftJoinAndSelect: () => query,
    where: () => query,
    getOne,
  };
  const manager = {
    createQueryBuilder: () => query,
    update: jest.fn<Promise<void>, [typeof User, string, Partial<User>]>(),
    delete: jest.fn(),
  };
  const sessions = { endAll: jest.fn() };
  const handler = new GoogleLoginHandler(
    {
      manager,
      transaction: (work: (m: typeof manager) => unknown) => work(manager),
    } as unknown as DataSource,
    sessions as unknown as SessionsService,
  );
  const identity = {
    googleId: 'g1',
    email: 'pera@gmail.com',
    firstName: 'Pera',
    lastName: 'Perić',
    isEmailOwner: true,
  };
  const user = {
    id: 'u1',
    role: UserRole.INDIVIDUAL,
    isActive: true,
    google_id: null,
    email_confirmed_at: new Date(),
  };
  /** Prvo traženje je po Google nalogu, drugo po emailu. */
  const found = (byGoogle: object | null, byEmail: object | null = null) =>
    getOne.mockResolvedValueOnce(byGoogle).mockResolvedValueOnce(byEmail);

  beforeEach(() => {
    jest.clearAllMocks();
    getOne.mockReset();
  });

  it('prijavljuje već povezan nalog bez izmena', async () => {
    found({ ...user, google_id: 'g1' });
    await expect(handler.execute(identity)).resolves.toMatchObject({
      status: 'user',
    });
    expect(manager.update).not.toHaveBeenCalled();
  });

  it('javlja da nalog ne postoji', async () => {
    found(null);
    await expect(handler.execute(identity)).resolves.toEqual({ status: 'new' });
  });

  it('potvrđen nalog povezuje i ne dira lozinku ni prijave', async () => {
    found(null, user);
    await expect(handler.execute(identity)).resolves.toMatchObject({
      status: 'user',
    });
    expect(manager.update).toHaveBeenCalledWith(User, 'u1', {
      google_id: 'g1',
    });
    expect(sessions.endAll).not.toHaveBeenCalled();
  });

  it('nepotvrđenom nalogu briše lozinku, prijave i linkove', async () => {
    found(null, { ...user, email_confirmed_at: null });
    await handler.execute(identity);
    const [, , changes] = manager.update.mock.calls[0];
    expect(changes).toMatchObject({ google_id: 'g1', password_hash: null });
    expect(changes.email_confirmed_at).toBeInstanceOf(Date);
    expect(manager.delete).toHaveBeenCalledWith(AccountToken, {
      user_id: 'u1',
    });
    expect(sessions.endAll).toHaveBeenCalledWith('u1', manager);
  });

  it.each([
    ['administrator', { role: UserRole.ADMIN }, {}, 'use_password'],
    ['drugi Google nalog', { google_id: 'g2' }, {}, 'use_password'],
    ['adresa nije Google-ova', {}, { isEmailOwner: false }, 'use_password'],
    ['deaktiviran', { isActive: false }, {}, 'deactivated'],
  ])('ne povezuje: %s', async (_, userChanges, identityChanges, status) => {
    found(null, { ...user, ...userChanges });
    await expect(
      handler.execute({ ...identity, ...identityChanges }),
    ).resolves.toEqual({ status });
    expect(manager.update).not.toHaveBeenCalled();
  });

  it('povezan, a deaktiviran nalog ne pušta', async () => {
    found({ ...user, google_id: 'g1', isActive: false });
    await expect(handler.execute(identity)).resolves.toEqual({
      status: 'deactivated',
    });
  });
});
