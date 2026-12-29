import {
  Controller,
  Delete,
  Param,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { DeleteDocumentTypeHandler } from './delete-document-type.handler';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('documents')
export class DeleteDocumentTypeController {
  constructor(
    private readonly deleteDocumentTypeHandler: DeleteDocumentTypeHandler,
  ) {}

  @Delete('types/:id')
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.deleteDocumentTypeHandler.execute(id);
  }
}
