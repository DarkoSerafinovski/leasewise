import { Controller, Patch, Param, Body, ParseUUIDPipe } from '@nestjs/common';
import { UpdateInstrumentHandler } from './update-instrument.handler';
import { CreateFullInstrumentDto } from '../createFullInstrument/create-full-instrument.dto';

@Controller('investments')
export class UpdateInstrumentController {
  constructor(
    private readonly updateInstrumentHandler: UpdateInstrumentHandler,
  ) {}

  @Patch(':id')
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: Partial<CreateFullInstrumentDto>,
  ) {
    return this.updateInstrumentHandler.execute(id, dto);
  }
}
