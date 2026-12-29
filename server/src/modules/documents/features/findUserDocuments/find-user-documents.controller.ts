import { Controller, Get, Param, Query, ParseEnumPipe } from '@nestjs/common';
import { FindUserDocumentsHandler } from './find-user-documents.handler';
import { Roles } from 'src/common/decorators/roles.decorator';
import { DocumentStatus } from 'src/common/entities/user-document.entity';

@Controller('documents')
export class FindUserDocumentsController {
  constructor(
    private readonly findUserDocumentsHandler: FindUserDocumentsHandler,
  ) {}

  @Get('user/:userId')
  @Roles('admin')
  async findByUser(
    @Param('userId') userId: string,
    @Query('status', new ParseEnumPipe(DocumentStatus, { optional: true }))
    status?: DocumentStatus,
  ) {
    return this.findUserDocumentsHandler.execute(userId, status);
  }
}
