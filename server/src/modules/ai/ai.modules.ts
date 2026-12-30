import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiUsage } from 'src/common/entities/ai-usage.entity';
import { AiQuotaService } from './features/explanation/ai-quota.service';
import { AiPdfExportHandler } from './features/aiPdfExport/ai-pdf-export.handler';
import { AiPdfExportController } from './features/aiPdfExport/ai-pdf-export.controller';
import { SimulationsModule } from '../simulations/simulations.module';
import { PdfModule } from 'src/common/pdf/pdf.module';
import { ExplanationWriter } from './features/explanation/explanation-writer';
import { SimulationExplanationController } from './features/explanation/simulation-explanation.controller';
import { SimulationExplanationHandler } from './features/explanation/simulation-explanation.handler';

@Module({
  imports: [TypeOrmModule.forFeature([AiUsage]), SimulationsModule, PdfModule],
  controllers: [SimulationExplanationController, AiPdfExportController],
  providers: [
    AiQuotaService,
    ExplanationWriter,
    SimulationExplanationHandler,
    AiPdfExportHandler,
  ],
})
export class AiAnalysisModule {}
