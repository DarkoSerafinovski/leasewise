import { Controller, Get } from '@nestjs/common';
import { FindAllDocumentTypesHandler } from './find-all-document-types.handler';

@Controller('documents')
export class FindAllDocumentTypesController {
  constructor(
    private readonly findAllDocumentTypesHandler: FindAllDocumentTypesHandler,
  ) {}

  @Get('types')
  async findAll() {
    return this.findAllDocumentTypesHandler.execute();
  }
}
