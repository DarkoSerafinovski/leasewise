import { Controller, Get } from '@nestjs/common';
import { FindAllPendingDocumentsHandler } from './find-all-pending-documents.handler';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('documents')
export class FindAllPendingDocumentsController {
  constructor(
    private readonly findAllPendingDocumentsHandler: FindAllPendingDocumentsHandler,
  ) {}

  @Get('pending')
  @Roles('admin')
  async findAllPending() {
    return this.findAllPendingDocumentsHandler.execute();
  }
}
