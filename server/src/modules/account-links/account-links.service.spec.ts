import type { ConfigService } from '@nestjs/config';
import type { EntityManager, Repository } from 'typeorm';
import {
  AccountToken,
  AccountTokenPurpose,
} from 'src/common/entities/account-token.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import type { MailContent } from 'src/common/mail/mail-template';
import type { MailService } from 'src/common/mail/mail.service';
import { AccountLinksService, hashToken } from './account-links.service';

const user = { id: 'u1', email: 'u@test.rs' };
const { PASSWORD_RESET } = AccountTokenPurpose;

describe('AccountLinksService', () => {
  const repo = {
    existsBy: jest.fn(),
    delete: jest.fn(),
    create: jest.fn((row: Partial<AccountToken>) => row),
    save: jest.fn((row: Partial<AccountToken>) =>
      Promise.resolve({ ...row, id: 't1' }),
    ),
  };
  const mail = { send: jest.fn<Promise<void>, [string, MailContent]>() };
  const service = new AccountLinksService(
    repo as unknown as Repository<AccountToken>,
    mail as unknown as MailService,
    { getOrThrow: () => 'https://primer.rs' } as unknown as ConfigService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    repo.existsBy.mockResolvedValue(false);
    mail.send.mockResolvedValue();
  });

  it('sends the token in the link and stores only its hash', async () => {
    await expect(service.send(PASSWORD_RESET, user)).resolves.toBe(true);

    const [to, content] = mail.send.mock.calls[0];
    const [page, token] = (content.action?.url ?? '').split('#');
    expect(to).toBe(user.email);
    expect(page).toBe('https://primer.rs/nova-lozinka');
    expect(token).toHaveLength(43);

    const saved = repo.save.mock.calls[0][0];
    expect(saved.token_hash).toBe(hashToken(token));
    expect(JSON.stringify(saved)).not.toContain(token);
    expect(saved.expires_at!.getTime()).toBeGreaterThan(Date.now());
  });

  it('replaces the previous link of the same kind', async () => {
    await service.send(PASSWORD_RESET, user);
    expect(repo.delete).toHaveBeenCalledWith({
      user_id: user.id,
      purpose: PASSWORD_RESET,
    });
  });

  it('does not send twice within a minute', async () => {
    repo.existsBy.mockResolvedValue(true);
    await expect(service.send(PASSWORD_RESET, user)).resolves.toBe(false);
    expect(mail.send).not.toHaveBeenCalled();
    expect(repo.delete).not.toHaveBeenCalled();
  });

  it('allows a retry when the mail did not go out', async () => {
    mail.send.mockRejectedValue(new Error('SMTP'));
    await expect(service.send(PASSWORD_RESET, user)).rejects.toThrow('SMTP');
    expect(repo.delete).toHaveBeenLastCalledWith({ id: 't1' });
  });

  describe('consume', () => {
    const query = {
      delete: jest.fn().mockReturnThis(),
      from: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      returning: jest.fn().mockReturnThis(),
      execute: jest.fn(),
    };
    const manager = {
      createQueryBuilder: () => query,
    } as unknown as EntityManager;

    it('looks up the hash for this purpose and returns the user', async () => {
      query.execute.mockResolvedValue({ raw: [{ user_id: 'u1' }] });
      await expect(
        service.consume([PASSWORD_RESET], 'abc', manager),
      ).resolves.toBe('u1');
      expect(query.where).toHaveBeenCalledWith(expect.any(String), {
        hash: hashToken('abc'),
        purposes: [PASSWORD_RESET],
      });
    });

    it('rejects an unknown, used or expired link', async () => {
      query.execute.mockResolvedValue({ raw: [] });
      await expect(
        service.consume([PASSWORD_RESET], 'abc', manager),
      ).rejects.toBeInstanceOf(BusinessValidationException);
    });
  });
});
