import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { FindOneDocumentHandler } from './find-one-document.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { assertOwnerOrAdmin } from 'src/common/auth/ownership';

@Controller('documents')
export class FindOneDocumentController {
  constructor(
    private readonly findOneDocumentHandler: FindOneDocumentHandler,
  ) {}

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: ActiveUserData,
  ) {
    const doc = await this.findOneDocumentHandler.execute(id);
    assertOwnerOrAdmin(user, doc.user_id);
    return doc;
  }
}
