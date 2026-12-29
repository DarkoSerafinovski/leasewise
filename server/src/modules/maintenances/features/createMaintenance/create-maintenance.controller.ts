import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateMaintenanceHandler } from './create-maintenance.handler';
import { CreateAssetMaintenanceDto } from './create-asset-maintenance.dto';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('maintenances')
export class CreateMaintenanceController {
  constructor(
    private readonly createMaintenanceHandler: CreateMaintenanceHandler,
  ) {}

  @Post('entry')
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateAssetMaintenanceDto) {
    return this.createMaintenanceHandler.execute(dto);
  }
}
