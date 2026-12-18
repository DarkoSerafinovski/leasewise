import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { FindOneMarketDepreciationHandler } from './find-one-market-depreciation.handler';

@Controller('market')
export class FindOneMarketDepreciationController {
  constructor(
    private readonly findOneMarketDepreciationHandler: FindOneMarketDepreciationHandler,
  ) {}

  @Get('categories/:id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.findOneMarketDepreciationHandler.execute(id);
  }
}
