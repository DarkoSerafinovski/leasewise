import { Module } from '@nestjs/common';
import { AiAnalysisController } from './features/ai-analysis/ai-analysis.controller';
import { AiAnalysisHandler } from './features/ai-analysis/ai-analysis.service';
import { AiPdfExportHandler } from './features/aiPdfExport/ai-pdf-export.handler';
import { AiPdfExportController } from './features/aiPdfExport/ai-pdf-export.controller';
import { SimulationsModule } from '../simulations/simulations.module';
import { PdfModule } from 'src/common/pdf/pdf.module';
import { CachedAiAnalysisHandler } from './features/ai-analysis/cached-ai-analysis.handler';

@Module({
  imports: [SimulationsModule, PdfModule],
  controllers: [AiAnalysisController, AiPdfExportController],
  providers: [AiAnalysisHandler, CachedAiAnalysisHandler, AiPdfExportHandler],
  exports: [AiAnalysisHandler],
})
export class AiAnalysisModule {}
