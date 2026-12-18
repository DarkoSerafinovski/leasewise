import { Controller, Delete, Param, ParseUUIDPipe } from '@nestjs/common';
import { DeleteCorrelationHandler } from './delete-correlation.handler';

@Controller('investments')
export class DeleteCorrelationController {
  constructor(
    private readonly deleteCorrelationHandler: DeleteCorrelationHandler,
  ) {}

  @Delete('correlations/:id')
  async remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.deleteCorrelationHandler.execute(id);
  }
}
