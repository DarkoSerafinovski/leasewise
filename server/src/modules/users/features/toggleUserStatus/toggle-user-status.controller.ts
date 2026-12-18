import {
  Controller,
  Patch,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { ToggleStatusHandler } from './toggle-user-status.handler';

@Controller('users')
export class ToggleStatusController {
  constructor(private readonly toggleStatusHandler: ToggleStatusHandler) {}

  @Patch(':id/toggle-status')
  @Roles('admin')
  @UseGuards(RolesGuard)
  async toggle(@Param('id', ParseUUIDPipe) id: string) {
    return this.toggleStatusHandler.execute(id);
  }
}
