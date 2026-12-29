import { Controller, Patch, Param, ParseUUIDPipe } from '@nestjs/common';
import { Roles } from 'src/common/decorators/roles.decorator';
import { ToggleStatusHandler } from './toggle-user-status.handler';

@Controller('users')
export class ToggleStatusController {
  constructor(private readonly toggleStatusHandler: ToggleStatusHandler) {}

  @Patch(':id/toggle-status')
  @Roles('admin')
  async toggle(@Param('id', ParseUUIDPipe) id: string) {
    return this.toggleStatusHandler.execute(id);
  }
}
