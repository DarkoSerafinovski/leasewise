import { Controller, Delete, Param, ParseUUIDPipe } from '@nestjs/common';
import { DeleteInstrumentHandler } from './delete-instrument.handler';

@Controller('investments')
export class DeleteInstrumentController {
  constructor(
    private readonly deleteInstrumentHandler: DeleteInstrumentHandler,
  ) {}

  @Delete(':id')
  async remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.deleteInstrumentHandler.execute(id);
  }
}
