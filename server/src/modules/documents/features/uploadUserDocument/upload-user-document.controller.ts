import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { UploadUserDocumentHandler } from './upload-user-document.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { CreateUserDocumentDto } from './create-user-document.dto';

@Controller('documents')
export class UploadUserDocumentController {
  constructor(
    private readonly uploadUserDocumentHandler: UploadUserDocumentHandler,
  ) {}

  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  async upload(
    @CurrentUser('userId') id: string,
    @Body() dto: CreateUserDocumentDto,
  ) {
    return this.uploadUserDocumentHandler.execute(dto, id);
  }
}
