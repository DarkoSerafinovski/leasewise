import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { UserThrottlerGuard } from 'src/common/throttling/user-throttler.guard';
import type { Response } from 'express';
import { AiPdfExportHandler } from './ai-pdf-export.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';

/**
 * Prvi izvoz zove LLM ako tekst nije već sačuvan, pa limit po korisniku čuva
 * Groq kvotu.
 */
export const AI_PDF_EXPORT_RATE_LIMIT = { limit: 10, ttl: 60_000 };

@Controller('simulations')
export class AiPdfExportController {
  constructor(private readonly aiPdfExportHandler: AiPdfExportHandler) {}

  @Get(':id/export-ai-pdf')
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: AI_PDF_EXPORT_RATE_LIMIT })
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
