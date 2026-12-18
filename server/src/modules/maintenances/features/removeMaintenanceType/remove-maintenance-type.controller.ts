import {
  Controller,
  Delete,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { RemoveMaintenanceTypeHandler } from './remove-maintenance-type.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('maintenances')
export class RemoveMaintenanceTypeController {
  constructor(
    private readonly removeMaintenanceTypeHandler: RemoveMaintenanceTypeHandler,
  ) {}

  @Delete('types/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: string | number) {
    return this.removeMaintenanceTypeHandler.execute(id);
  }
}
