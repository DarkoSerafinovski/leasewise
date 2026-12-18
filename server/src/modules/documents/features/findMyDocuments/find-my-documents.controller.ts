import { Controller, Get, Query, ParseEnumPipe } from '@nestjs/common';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { DocumentStatus } from 'src/common/entities/user-document.entity';
import { FindUserDocumentsHandler } from '../findUserDocuments/find-user-documents.handler';

@Controller('documents')
export class FindMyDocumentsController {
  constructor(
    private readonly findUserDocumentsHandler: FindUserDocumentsHandler,
  ) {}

  @Get('my')
  async findMyDocuments(
    @CurrentUser('userId') id: string,
    @Query('status', new ParseEnumPipe(DocumentStatus, { optional: true }))
    status?: DocumentStatus,
  ) {
    return this.findUserDocumentsHandler.execute(id, status);
  }
}
