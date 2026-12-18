import { Controller, Get, Param, Res } from '@nestjs/common';
import type { Response } from 'express';
import { AiPdfExportHandler } from './ai-pdf-export.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';

@Controller('simulations')
export class AiPdfExportController {
  constructor(private readonly aiPdfExportHandler: AiPdfExportHandler) {}

  @Get(':id/export-ai-pdf')
  async exportPdf(
    @Param('id') simulationId: string,
    @CurrentUser('userId') userId: string,
    @Res() res: Response,
  ): Promise<void> {
    const pdfBuffer = await this.aiPdfExportHandler.execute(
      simulationId,
      userId,
    );

    const filename = `LeaseWise-Analiza-${simulationId.slice(0, 8)}.pdf`;

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': pdfBuffer.length,

      'Cache-Control': 'no-cache, no-store, must-revalidate',
      Pragma: 'no-cache',
      Expires: '0',
    });

    res.end(pdfBuffer);
  }
}
