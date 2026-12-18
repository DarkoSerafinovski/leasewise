import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { CreateDocumentTypeHandler } from './create-document-type.handler';
import { CreateDocumentTypeDto } from './create-document-type.dto';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('documents')
export class CreateDocumentTypeController {
  constructor(
    private readonly createDocumentTypeHandler: CreateDocumentTypeHandler,
  ) {}

  @Post('types')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateDocumentTypeDto) {
    return this.createDocumentTypeHandler.execute(dto);
  }
}
