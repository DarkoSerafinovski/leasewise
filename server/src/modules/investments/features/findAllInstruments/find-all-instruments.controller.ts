import { Controller, Get } from '@nestjs/common';
import { FindAllInstrumentsHandler } from './find-all-instruments.handler';

@Controller('investments')
export class FindAllInstrumentsController {
  constructor(
    private readonly findAllInstrumentsHandler: FindAllInstrumentsHandler,
  ) {}

  @Get()
  async findAll() {
    return this.findAllInstrumentsHandler.execute();
  }
}
