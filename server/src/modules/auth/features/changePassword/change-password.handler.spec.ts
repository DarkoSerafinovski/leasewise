import * as bcrypt from 'bcrypt';
import type { DataSource } from 'typeorm';
import {
  AccountToken,
  AccountTokenPurpose,
} from 'src/common/entities/account-token.entity';
import { User } from 'src/common/entities/user.entity';
import type { AccountLinksService } from 'src/modules/account-links/account-links.service';
import type { SessionsService } from 'src/modules/sessions/sessions.service';
import { ChangePasswordHandler } from './change-password.handler';

describe('ChangePasswordHandler', () => {
  const manager = {
    findOne: jest.fn(),
    update: jest.fn<Promise<void>, [typeof User, string, Partial<User>]>(),
    delete: jest.fn(),
  };
  const links = { notifyPasswordChanged: jest.fn() };
  const sessions = { endAll: jest.fn() };
  const handler = new ChangePasswordHandler(
    {
      manager,
      transaction: (work: (m: typeof manager) => unknown) => work(manager),
    } as unknown as DataSource,
    links as unknown as AccountLinksService,
    sessions as unknown as SessionsService,
  );
  const currentPassword = 'stara-lozinka';
  let user: { id: string; email: string; password_hash: string };

  beforeAll(async () => {
    const password_hash = await bcrypt.hash(currentPassword, 4);
    user = { id: 'u1', email: 'u@test.rs', password_hash };
  });

  beforeEach(() => {
    jest.clearAllMocks();
    manager.findOne.mockResolvedValue(user);
  });

  const expectNothingChanged = () => {
    expect(manager.update).not.toHaveBeenCalled();
    expect(sessions.endAll).not.toHaveBeenCalled();
    expect(links.notifyPasswordChanged).not.toHaveBeenCalled();
  };

  it('čuva novu lozinku, odjavljuje sve uređaje i šalje obaveštenje', async () => {
    await handler.execute('u1', {
      currentPassword,
      newPassword: 'nova-lozinka',
    });

    const [, id, changes] = manager.update.mock.calls[0];
    expect(id).toBe('u1');
    expect(await bcrypt.compare('nova-lozinka', changes.password_hash!)).toBe(
      true,
    );
    expect(changes.password_changed_at).toBeInstanceOf(Date);
    expect(manager.delete).toHaveBeenCalledWith(AccountToken, {
      user_id: 'u1',
      purpose: AccountTokenPurpose.PASSWORD_RESET,
    });
    expect(sessions.endAll).toHaveBeenCalledWith('u1', manager);
    expect(links.notifyPasswordChanged).toHaveBeenCalledWith(user);
  });

  it('odbija pogrešnu trenutnu lozinku sa 400, a ne 401', async () => {
    await expect(
      handler.execute('u1', {
        currentPassword: 'pogresna',
        newPassword: 'nova-lozinka',
      }),
    ).rejects.toMatchObject({
      status: 400,
      message: 'Trenutna lozinka nije tačna.',
    });
    expectNothingChanged();
  });

  it('odbija istu lozinku', async () => {
    await expect(
      handler.execute('u1', { currentPassword, newPassword: currentPassword }),
    ).rejects.toThrow('mora da se razlikuje');
    expectNothingChanged();
  });
});
