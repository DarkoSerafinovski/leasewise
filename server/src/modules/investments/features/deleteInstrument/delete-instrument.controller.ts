import { Controller, Delete, Param, ParseUUIDPipe } from '@nestjs/common';
import { DeleteInstrumentHandler } from './delete-instrument.handler';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('investments')
export class DeleteInstrumentController {
  constructor(
    private readonly deleteInstrumentHandler: DeleteInstrumentHandler,
  ) {}

  @Delete(':id')
  @Roles('admin')
  async remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.deleteInstrumentHandler.execute(id);
  }
}
