import { Module } from '@nestjs/common';
import { PdfModule } from 'src/common/pdf/pdf.module';
import { UserContextModule } from 'src/common/user-context/user-context.module';
import { FinancingsModule } from '../financings/financings.module';
import { InvestmentsModule } from '../investments/investments.module';
import { SimulationsModule } from '../simulations/simulations.module';
import { UsersModule } from '../users/users.module';
import { BuildPlanHandler } from './features/buildPlan/build-plan.handler';
import { FinancialPlanController } from './features/buildPlan/financial-plan.controller';
import { ExportPlanPdfHandler } from './features/exportPlanPdf/export-plan-pdf.handler';

@Module({
  imports: [
    UserContextModule,
    PdfModule,
    FinancingsModule,
    InvestmentsModule,
    SimulationsModule,
    UsersModule,
  ],
  controllers: [FinancialPlanController],
  providers: [BuildPlanHandler, ExportPlanPdfHandler],
})
export class FinancialPlanModule {}
