import { ForbiddenException } from '@nestjs/common';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import type { FinancingDto } from './financing.dto';
import { FinancingsController } from './financings.controller';
import type { ManageFinancingsHandler } from './manage-financings.handler';

const user = (userId: string): ActiveUserData => ({
  userId,
  email: '',
  role: 'individual',
  sessionId: 's',
});

describe('FinancingsController', () => {
  const handler = {
    findOneOrFail: jest
      .fn()
      .mockResolvedValue({ id: 'f1', user_id: 'vlasnik' }),
    update: jest.fn(),
    remove: jest.fn(),
  };
  const controller = new FinancingsController(
    handler as unknown as ManageFinancingsHandler,
  );
  const dto = {} as FinancingDto;

  it('tuđe finansiranje ne može da se menja ni briše', async () => {
    await expect(controller.update('f1', dto, user('drugi'))).rejects.toThrow(
      ForbiddenException,
    );
    await expect(controller.remove('f1', user('drugi'))).rejects.toThrow(
      ForbiddenException,
    );
    expect(handler.update).not.toHaveBeenCalled();
    expect(handler.remove).not.toHaveBeenCalled();
  });

  it('vlasnik može', async () => {
    await controller.update('f1', dto, user('vlasnik'));
    await controller.remove('f1', user('vlasnik'));
    expect(handler.update).toHaveBeenCalled();
    expect(handler.remove).toHaveBeenCalledWith('f1');
  });
});
