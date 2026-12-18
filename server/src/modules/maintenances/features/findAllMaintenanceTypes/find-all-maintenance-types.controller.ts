import { Controller, Get, Query, ParseEnumPipe } from '@nestjs/common';
import { FindAllMaintenanceTypesHandler } from './find-all-maintenance-types.handler';

@Controller('maintenances')
export class FindAllMaintenanceTypesController {
  constructor(
    private readonly findAllMaintenanceTypesHandler: FindAllMaintenanceTypesHandler,
  ) {}

  @Get('types')
  async findAll(
    @Query(
      'targetType',
      new ParseEnumPipe(['vehicle', 'property'] as const, { optional: true }),
    )
    targetType?: 'vehicle' | 'property',
  ) {
    return this.findAllMaintenanceTypesHandler.execute(targetType);
  }
}
