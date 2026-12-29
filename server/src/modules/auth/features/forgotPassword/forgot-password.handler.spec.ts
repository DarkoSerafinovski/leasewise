import type { AccountLinksService } from 'src/modules/account-links/account-links.service';
import type { FindOneByEmailHandler } from 'src/modules/users/features/findOneByEmail/find-one-by-email.handler';
import { ForgotPasswordHandler } from './forgot-password.handler';

describe('ForgotPasswordHandler', () => {
  const findByEmail = { execute: jest.fn() };
  const links = { sendInBackground: jest.fn() };
  const handler = new ForgotPasswordHandler(
    findByEmail as unknown as FindOneByEmailHandler,
    links as unknown as AccountLinksService,
  );
  const ask = (user: object | null) => {
    findByEmail.execute.mockResolvedValue(user);
    return handler.execute({ email: 'u@test.rs' });
  };

  beforeEach(() => jest.clearAllMocks());

  it('gives the same answer whether or not the account exists', async () => {
    const existing = await ask({ id: 'u1', isActive: true });
    expect(links.sendInBackground).toHaveBeenCalledTimes(1);
    const missing = await ask(null);
    const inactive = await ask({ id: 'u2', isActive: false });
    expect(links.sendInBackground).toHaveBeenCalledTimes(1);
    expect(missing).toEqual(existing);
    expect(inactive).toEqual(existing);
  });
});
