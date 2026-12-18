import { Controller, Get, Param, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ExportSimulationPdfHandler } from './export-simulation-pdf.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';

@Controller('simulations')
export class ExportSimulationPdfController {
  constructor(private readonly handler: ExportSimulationPdfHandler) {}

  @Get(':id/pdf')
  async handle(
    @Param('id') id: string,
    @Query('title') customTitle: string,
    @CurrentUser('userId') userId: string,
    @Res() res: Response,
  ) {
    const { doc, filename } = await this.handler.execute(
      id,
      userId,
      customTitle,
    );

    res.setHeader('Content-Type', 'application/pdf');
    // Sanitizacija naziva za Content-Disposition zaglavlje
    const safeFilename = encodeURIComponent(filename);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${safeFilename}"; filename*=UTF-8''${safeFilename}`,
    );

    doc.pipe(res);
    doc.end();
  }
}
