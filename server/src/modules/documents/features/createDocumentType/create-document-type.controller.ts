import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateDocumentTypeHandler } from './create-document-type.handler';
import { CreateDocumentTypeDto } from './create-document-type.dto';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('documents')
export class CreateDocumentTypeController {
  constructor(
    private readonly createDocumentTypeHandler: CreateDocumentTypeHandler,
  ) {}

  @Post('types')
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateDocumentTypeDto) {
    return this.createDocumentTypeHandler.execute(dto);
  }
}
