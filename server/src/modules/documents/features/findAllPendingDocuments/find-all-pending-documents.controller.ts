import { Controller, Get, UseGuards } from '@nestjs/common';
import { FindAllPendingDocumentsHandler } from './find-all-pending-documents.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('documents')
export class FindAllPendingDocumentsController {
  constructor(
    private readonly findAllPendingDocumentsHandler: FindAllPendingDocumentsHandler,
  ) {}

  @Get('pending')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async findAllPending() {
    return this.findAllPendingDocumentsHandler.execute();
  }
}
