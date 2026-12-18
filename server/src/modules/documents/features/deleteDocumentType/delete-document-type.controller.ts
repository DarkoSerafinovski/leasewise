import {
  Controller,
  Delete,
  Param,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { DeleteDocumentTypeHandler } from './delete-document-type.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('documents')
export class DeleteDocumentTypeController {
  constructor(
    private readonly deleteDocumentTypeHandler: DeleteDocumentTypeHandler,
  ) {}

  @Delete('types/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.deleteDocumentTypeHandler.execute(id);
  }
}
