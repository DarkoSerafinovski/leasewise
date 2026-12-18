import {
  Controller,
  Patch,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ToggleActiveStatusHandler } from './toggle-active-status.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('financial-products')
export class ToggleActiveStatusController {
  constructor(
    private readonly toggleActiveStatusHandler: ToggleActiveStatusHandler,
  ) {}

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Patch(':id/toggle-status')
  async toggleStatus(@Param('id', ParseUUIDPipe) id: string) {
    return this.toggleActiveStatusHandler.execute(id);
  }
}
