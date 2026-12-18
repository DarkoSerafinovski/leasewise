import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  ParseEnumPipe,
} from '@nestjs/common';
import { FindUserDocumentsHandler } from './find-user-documents.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { DocumentStatus } from 'src/common/entities/user-document.entity';

@Controller('documents')
export class FindUserDocumentsController {
  constructor(
    private readonly findUserDocumentsHandler: FindUserDocumentsHandler,
  ) {}

  @Get('user/:userId')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async findByUser(
    @Param('userId') userId: string,
    @Query('status', new ParseEnumPipe(DocumentStatus, { optional: true }))
    status?: DocumentStatus,
  ) {
    return this.findUserDocumentsHandler.execute(userId, status);
  }
}
