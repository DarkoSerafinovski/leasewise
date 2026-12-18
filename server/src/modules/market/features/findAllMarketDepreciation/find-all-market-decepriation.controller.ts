import { Controller, Get, Query, ParseEnumPipe } from '@nestjs/common';
import { FindAllMarketDepreciationsHandler } from './find-all-market-decepriation.handler';

@Controller('market')
export class FindAllMarketDepreciationsController {
  constructor(
    private readonly findAllMarketDepreciationsHandler: FindAllMarketDepreciationsHandler,
  ) {}

  @Get('categories')
  async findAll(
    @Query(
      'category',
      new ParseEnumPipe(['vehicle', 'property'] as const, { optional: true }),
    )
    category?: 'vehicle' | 'property',
  ) {
    return this.findAllMarketDepreciationsHandler.execute(category);
  }
}
