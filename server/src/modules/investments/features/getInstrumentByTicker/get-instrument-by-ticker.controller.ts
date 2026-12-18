import { Controller, Get, Param } from '@nestjs/common';
import { GetInstrumentByTickerHandler } from './get-instrument-by-ticker.handler';

@Controller('investments')
export class GetInstrumentByTickerController {
  constructor(
    private readonly getInstrumentByTickerHandler: GetInstrumentByTickerHandler,
  ) {}

  @Get('ticker/:ticker')
  async getByTicker(@Param('ticker') ticker: string) {
    return this.getInstrumentByTickerHandler.execute(ticker);
  }
}
