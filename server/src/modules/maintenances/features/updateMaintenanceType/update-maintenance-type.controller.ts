import { Controller, Param, Body, Put } from '@nestjs/common';
import { UpdateMaintenanceTypeHandler } from './update-maintenance-type.handler';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UpdateMaintenanceTypeDto } from './update-maintenance-type.dto';

@Controller('maintenances')
export class UpdateMaintenanceTypeController {
  constructor(
    private readonly updateMaintenanceTypeHandler: UpdateMaintenanceTypeHandler,
  ) {}

  @Put('types/:id')
  @Roles('admin')
  async update(@Param('id') id: string, @Body() dto: UpdateMaintenanceTypeDto) {
    return this.updateMaintenanceTypeHandler.execute(id, dto);
  }
}
