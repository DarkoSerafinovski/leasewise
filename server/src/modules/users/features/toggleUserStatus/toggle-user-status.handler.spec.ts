import type { User } from 'src/common/entities/user.entity';
import type { SessionsService } from 'src/modules/sessions/sessions.service';
import type { Repository } from 'typeorm';
import { ToggleStatusHandler } from './toggle-user-status.handler';

describe('ToggleStatusHandler', () => {
  const sessions = { endAll: jest.fn() };
  const manager = {
    save: jest.fn(),
    transaction: (work: (m: unknown) => unknown) => work(manager),
  };
  const toggle = (isActive: boolean) =>
    new ToggleStatusHandler(
      {
        findOne: jest.fn().mockResolvedValue({ id: 'u1', isActive }),
        manager,
      } as unknown as Repository<User>,
      sessions as unknown as SessionsService,
    ).execute('u1');

  beforeEach(() => jest.clearAllMocks());

  it('deaktivacija završava sve prijave', async () => {
    await expect(toggle(true)).resolves.toMatchObject({ currentStatus: false });
    expect(sessions.endAll).toHaveBeenCalledWith('u1', manager);
  });

  it('aktivacija ne dira prijave', async () => {
    await expect(toggle(false)).resolves.toMatchObject({ currentStatus: true });
    expect(sessions.endAll).not.toHaveBeenCalled();
  });
});
