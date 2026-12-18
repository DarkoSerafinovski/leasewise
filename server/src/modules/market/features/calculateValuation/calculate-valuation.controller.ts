import { Controller, Get, Param, Query, ParseUUIDPipe } from '@nestjs/common';
import { CalculateValuationHandler } from './calculate-valuation.handler';
import { CalculateValuationDto } from './calculate-valuation.dto';

@Controller('market')
export class CalculateValuationController {
  constructor(
    private readonly calculateValuationHandler: CalculateValuationHandler,
  ) {}

  @Get('valuation/:assetId')
  async calculate(
    @Param('assetId', ParseUUIDPipe) assetId: string,
    @Query() dto: CalculateValuationDto,
  ) {
    return this.calculateValuationHandler.execute(assetId, dto.targetYear);
  }
}
