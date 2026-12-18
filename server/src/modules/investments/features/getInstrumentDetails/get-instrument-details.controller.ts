import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { GetInstrumentDetailsHandler } from './get-instrument-details.handler';

@Controller('investments')
export class GetInstrumentDetailsController {
  constructor(
    private readonly getInstrumentDetailsHandler: GetInstrumentDetailsHandler,
  ) {}

  @Get('instrument/:id')
  async getDetails(@Param('id', ParseUUIDPipe) id: string) {
    return this.getInstrumentDetailsHandler.execute(id);
  }
}
