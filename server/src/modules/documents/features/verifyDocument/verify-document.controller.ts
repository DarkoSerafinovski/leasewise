import { Controller, Patch, Param, Body } from '@nestjs/common';
import { VerifyDocumentHandler } from './verify-document.handler';
import { Roles } from 'src/common/decorators/roles.decorator';
import { VerifyDocumentDto } from './verify-document.dto';

@Controller('documents')
export class VerifyDocumentController {
  constructor(private readonly verifyDocumentHandler: VerifyDocumentHandler) {}

  @Patch(':id/verify')
  @Roles('admin')
  async verify(@Param('id') id: string, @Body() dto: VerifyDocumentDto) {
    return this.verifyDocumentHandler.execute(id, dto);
  }
}
