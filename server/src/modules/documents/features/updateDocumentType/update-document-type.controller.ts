import {
  Controller,
  Patch,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { UpdateDocumentTypeHandler } from './update-document-type.handler';
import { UpdateDocumentTypeDto } from './update-document-type.dto';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('documents')
export class UpdateDocumentTypeController {
  constructor(
    private readonly updateDocumentTypeHandler: UpdateDocumentTypeHandler,
  ) {}

  @Patch('types/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDocumentTypeDto,
  ) {
    return this.updateDocumentTypeHandler.execute(id, dto);
  }
}
