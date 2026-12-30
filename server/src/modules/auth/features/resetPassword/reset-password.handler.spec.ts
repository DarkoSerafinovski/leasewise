import * as bcrypt from 'bcrypt';
import { In, type DataSource } from 'typeorm';
import {
  AccountToken,
  AccountTokenPurpose,
  PASSWORD_PURPOSES,
} from 'src/common/entities/account-token.entity';
import { User } from 'src/common/entities/user.entity';
import type { AccountLinksService } from 'src/modules/account-links/account-links.service';
import type { SessionsService } from 'src/modules/sessions/sessions.service';
import { ResetPasswordHandler } from './reset-password.handler';

describe('ResetPasswordHandler', () => {
  const manager = {
    findOneByOrFail: jest.fn(),
    delete: jest.fn(),
    update: jest.fn<Promise<void>, [typeof User, string, Partial<User>]>(),
  };
  const passwordLinks = {
    user_id: 'u1',
    purpose: In(PASSWORD_PURPOSES),
  };
  const links = { consume: jest.fn(), notifyPasswordChanged: jest.fn() };
  const sessions = { endAll: jest.fn() };
  const handler = new ResetPasswordHandler(
    {
      transaction: (work: (m: typeof manager) => unknown) => work(manager),
    } as unknown as DataSource,
    links as unknown as AccountLinksService,
    sessions as unknown as SessionsService,
  );
  const dto = { token: 'abc', password: 'nova-lozinka' };

  beforeEach(() => jest.clearAllMocks());

  it('stores the hash, ends old sessions and confirms the email', async () => {
    const user = { id: 'u1', email: 'u@test.rs', email_confirmed_at: null };
    links.consume.mockResolvedValue('u1');
    manager.findOneByOrFail.mockResolvedValue(user);
    await handler.execute(dto);

    expect(links.consume).toHaveBeenCalledWith(
      [AccountTokenPurpose.PASSWORD_RESET, AccountTokenPurpose.PARTNER_INVITE],
      'abc',
      manager,
    );
    const [, id, changes] = manager.update.mock.calls[0];
    expect(id).toBe('u1');
    expect(await bcrypt.compare(dto.password, changes.password_hash!)).toBe(
      true,
    );
    expect(changes.password_changed_at).toBeInstanceOf(Date);
    expect(changes.email_confirmed_at).toBeInstanceOf(Date);
    expect(sessions.endAll).toHaveBeenCalledWith('u1', manager);
    expect(manager.delete).toHaveBeenCalledWith(AccountToken, passwordLinks);
    expect(links.notifyPasswordChanged).toHaveBeenCalledWith(user);
  });

  it('changes nothing when the link is not valid', async () => {
    links.consume.mockRejectedValue(new Error('istekao'));
    await expect(handler.execute(dto)).rejects.toThrow('istekao');
    expect(manager.update).not.toHaveBeenCalled();
    expect(sessions.endAll).not.toHaveBeenCalled();
    expect(links.notifyPasswordChanged).not.toHaveBeenCalled();
  });
});
