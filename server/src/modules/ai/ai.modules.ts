import { Module } from '@nestjs/common';
import { AiPdfExportHandler } from './features/aiPdfExport/ai-pdf-export.handler';
import { AiPdfExportController } from './features/aiPdfExport/ai-pdf-export.controller';
import { SimulationsModule } from '../simulations/simulations.module';
import { PdfModule } from 'src/common/pdf/pdf.module';
import { ExplanationWriter } from './features/explanation/explanation-writer';
import { SimulationExplanationController } from './features/explanation/simulation-explanation.controller';
import { SimulationExplanationHandler } from './features/explanation/simulation-explanation.handler';

@Module({
  imports: [SimulationsModule, PdfModule],
  controllers: [SimulationExplanationController, AiPdfExportController],
  providers: [
    ExplanationWriter,
    SimulationExplanationHandler,
    AiPdfExportHandler,
  ],
})
export class AiAnalysisModule {}
