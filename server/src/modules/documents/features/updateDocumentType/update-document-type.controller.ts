import { Controller, Patch, Param, Body, ParseIntPipe } from '@nestjs/common';
import { UpdateDocumentTypeHandler } from './update-document-type.handler';
import { UpdateDocumentTypeDto } from './update-document-type.dto';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('documents')
export class UpdateDocumentTypeController {
  constructor(
    private readonly updateDocumentTypeHandler: UpdateDocumentTypeHandler,
  ) {}

  @Patch('types/:id')
  @Roles('admin')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDocumentTypeDto,
  ) {
    return this.updateDocumentTypeHandler.execute(id, dto);
  }
}
