import { Controller, Get, Param, Query, ParseUUIDPipe } from '@nestjs/common';
import { GetProjectedTotalCostHandler } from './get-projected-total-cost.handler';
import { GetProjectedTotalCostDto } from './get-projected-total-cost.dto';

@Controller('maintenances')
export class GetProjectedTotalCostController {
  constructor(
    private readonly getProjectedTotalCostHandler: GetProjectedTotalCostHandler,
  ) {}

  @Get('tco/:assetId')
  async getProjectedCost(
    @Param('assetId', ParseUUIDPipe) assetId: string,
    @Query() dto: GetProjectedTotalCostDto,
  ) {
    return this.getProjectedTotalCostHandler.execute(assetId, dto.years);
  }
}
