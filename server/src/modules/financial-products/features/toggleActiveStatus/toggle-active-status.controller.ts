import { Controller, Patch, Param, ParseUUIDPipe } from '@nestjs/common';
import { ToggleActiveStatusHandler } from './toggle-active-status.handler';
import { Roles } from 'src/common/decorators/roles.decorator';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';

@Controller('financial-products')
export class ToggleActiveStatusController {
  constructor(
    private readonly toggleActiveStatusHandler: ToggleActiveStatusHandler,
  ) {}

  @Roles('admin')
  @Patch(':id/toggle-status')
  async toggleStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: ActiveUserData,
  ) {
    return this.toggleActiveStatusHandler.execute(id, user);
  }
}
