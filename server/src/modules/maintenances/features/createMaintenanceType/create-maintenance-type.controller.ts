import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateMaintenanceTypeHandler } from './create-maintenance-type.handler';
import { CreateMaintenanceTypeDto } from './create-maintenance-type.dto';

@Controller('maintenances')
export class CreateMaintenanceTypeController {
  constructor(
    private readonly createMaintenanceTypeHandler: CreateMaintenanceTypeHandler,
  ) {}

  @Post('types')
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateMaintenanceTypeDto) {
    return this.createMaintenanceTypeHandler.execute(dto);
  }
}
