import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';
import { UploadUserDocumentHandler } from './upload-user-document.handler';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { CreateUserDocumentDto } from './create-user-document.dto';
import { DocumentFileInterceptor } from './document-file.interceptor';

@Controller('documents')
export class UploadUserDocumentController {
  constructor(
    private readonly uploadUserDocumentHandler: UploadUserDocumentHandler,
  ) {}

  /** Multipart: `file` (PDF/PNG/JPG, do 5 MB) + `doc_type_id`. */
  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(DocumentFileInterceptor)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'doc_type_id'],
      properties: {
        file: { type: 'string', format: 'binary' },
        doc_type_id: { type: 'integer' },
      },
    },
  })
  async upload(
    @CurrentUser() user: ActiveUserData,
    @Body() dto: CreateUserDocumentDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    return this.uploadUserDocumentHandler.execute(dto, user, file);
  }
}
