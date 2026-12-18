import { Controller, Get } from '@nestjs/common';
import { FindAllIndexRatesHandler } from './find-all-index-rates.handler';

@Controller('index-rates')
export class FindAllIndexRatesController {
  constructor(
    private readonly findAllIndexRatesHandler: FindAllIndexRatesHandler,
  ) {}

  @Get()
  async findAll() {
    console.log('OVDE');
    return this.findAllIndexRatesHandler.execute();
  }
}
