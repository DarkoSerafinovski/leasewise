import { ForbiddenException } from '@nestjs/common';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import type { SessionsService } from 'src/modules/sessions/sessions.service';
import { SessionsController } from './sessions.controller';

describe('SessionsController', () => {
  const sessions = {
    findActive: jest.fn(),
    findOneOrFail: jest.fn(),
    endById: jest.fn(),
  };
  const controller = new SessionsController(
    sessions as unknown as SessionsService,
  );
  const user: ActiveUserData = {
    userId: 'u1',
    email: 'u@test.rs',
    role: 'individual',
    sessionId: 's1',
  };
  const created_at = new Date('2026-12-28T10:00:00Z');
  const rotated_at = new Date('2026-12-29T10:00:00Z');

  beforeEach(() => jest.clearAllMocks());

  it('stavlja ovaj uređaj na prvo mesto i ne vraća heš tokena', async () => {
    const row = { user_id: 'u1', token_hash: 'tajna', created_at };
    sessions.findActive.mockResolvedValue([
      { ...row, id: 's2', device: null, rotated_at: null },
      { ...row, id: 's1', device: 'Chrome, Windows', rotated_at },
    ]);
    await expect(controller.findMine(user)).resolves.toEqual([
      {
        id: 's1',
        device: 'Chrome, Windows',
        startedAt: created_at,
        lastUsedAt: rotated_at,
        isCurrent: true,
      },
      {
        id: 's2',
        device: null,
        startedAt: created_at,
        lastUsedAt: created_at,
        isCurrent: false,
      },
    ]);
  });

  it('odjavljuje svoj uređaj', async () => {
    sessions.findOneOrFail.mockResolvedValue({ user_id: 'u1' });
    await controller.end('s2', user);
    expect(sessions.endById).toHaveBeenCalledWith('s2');
  });

  it('ne može da odjavi tuđ uređaj', async () => {
    sessions.findOneOrFail.mockResolvedValue({ user_id: 'u2' });
    await expect(controller.end('s9', user)).rejects.toThrow(
      ForbiddenException,
    );
    expect(sessions.endById).not.toHaveBeenCalled();
  });
});
