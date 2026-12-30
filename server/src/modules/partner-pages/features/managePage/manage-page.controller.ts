import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { DocumentFileInterceptor } from 'src/modules/documents/features/uploadUserDocument/document-file.interceptor';
import { ManagePageHandler } from './manage-page.handler';
import { UpdatePageDto } from './update-page.dto';

/** Samo sopstvena strana: kuća ili salon se čitaju iz baze po korisniku. */
@Controller('partner/page')
@Roles('partner', 'salon')
export class ManagePageController {
  constructor(private readonly page: ManagePageHandler) {}

  @Get()
  find(@CurrentUser('userId') userId: string) {
    return this.page.find(userId);
  }

  @Put()
  update(@CurrentUser('userId') userId: string, @Body() dto: UpdatePageDto) {
    return this.page.update(userId, dto);
  }

  /** Multipart polje `file` (PNG ili JPG, do 1 MB). */
  @Post('logo')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(DocumentFileInterceptor)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  setLogo(
    @CurrentUser('userId') userId: string,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    return this.page.setLogo(userId, file);
  }

  @Delete('logo')
  removeLogo(@CurrentUser('userId') userId: string) {
    return this.page.removeLogo(userId);
  }
}
