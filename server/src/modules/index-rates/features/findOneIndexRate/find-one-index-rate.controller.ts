import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { FindOneIndexRateHandler } from './find-one-index-rate.handler';

@Controller('index-rates')
export class FindOneIndexRateController {
  constructor(
    private readonly findOneIndexRateHandler: FindOneIndexRateHandler,
  ) {}

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.findOneIndexRateHandler.execute(id);
  }
}
