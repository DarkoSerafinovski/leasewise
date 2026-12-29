import { Module } from '@nestjs/common';
import { PdfLayoutService } from './pdf-layout.service';

@Module({
  providers: [PdfLayoutService],
  exports: [PdfLayoutService],
})
export class PdfModule {}
