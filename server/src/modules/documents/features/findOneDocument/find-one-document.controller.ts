import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { FindOneDocumentHandler } from './find-one-document.handler';

@Controller('documents')
export class FindOneDocumentController {
  constructor(
    private readonly findOneDocumentHandler: FindOneDocumentHandler,
  ) {}

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.findOneDocumentHandler.execute(id);
  }
}
