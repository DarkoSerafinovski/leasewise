import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { FindAllDocumentTypesHandler } from './find-all-document-types.handler';

@Controller('documents')
export class FindAllDocumentTypesController {
  constructor(
    private readonly findAllDocumentTypesHandler: FindAllDocumentTypesHandler,
  ) {}

  @Get('types')
  async findAll(@CurrentUser('role') role: string) {
    return this.findAllDocumentTypesHandler.execute(role);
  }
}
