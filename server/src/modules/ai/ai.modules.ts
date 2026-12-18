import { Module } from '@nestjs/common';
import { AiAnalysisController } from './features/ai-analysis/ai-analysis.controller';
import { AiAnalysisHandler } from './features/ai-analysis/ai-analysis.service';
import { AiPdfExportHandler } from './features/aiPdfExport/ai-pdf-export.handler';
import { AiPdfExportController } from './features/aiPdfExport/ai-pdf-export.controller';
import { SimulationsModule } from '../simulations/simulations.module';

@Module({
  imports: [SimulationsModule],
  controllers: [AiAnalysisController, AiPdfExportController],
  providers: [AiAnalysisHandler, AiPdfExportHandler],
  exports: [AiAnalysisHandler],
})
export class AiAnalysisModule {}
