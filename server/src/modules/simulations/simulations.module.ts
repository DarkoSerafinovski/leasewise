import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Simulation } from '../../common/entities/simulation.entity';
import { AssetsModule } from '../assets/assets.module';
import { FinancialProductsModule } from '../financial-products/financial-products.module';
import { PortfoliosModule } from '../portfolios/portfolios.module';
import { UsersModule } from '../users/users.module';
import { MaintenancesModule } from '../maintenances/maintenances.module';
import { CalculateFinancedController } from './features/calculateWithoutSelfFunding/calculate-financed.controller';
import { CalculateFinancedHandler } from './features/calculateWithoutSelfFunding/calculate-financed.handler';
import { MarketModule } from '../market/market.module';
import { InvestmentsModule } from '../investments/investments.module';
import { CalculateSelfFundingController } from './features/calculateWithSelfFunding/calculate-self-funding.controller';
import { CalculateSelfFundingHandler } from './features/calculateWithSelfFunding/calculate-self-funding.handler';
import { SaveSimulationHandler } from './features/saveSimulation/save-simulation.handler';
import { SimulationResult } from 'src/common/entities/simulation-results.entity';
import { SelfFundingProgram } from 'src/common/entities/self-funding-program.entity';
import { SaveSimulationController } from './features/saveSimulation/save-simulation.controller';
import { GetUserSimulationsController } from './features/getUserSimulations/get-user-simulations.controller';
import { GetUserSimulationsHandler } from './features/getUserSimulations/get-user-simulations.handler';
import { GetSimulationDetailsController } from './features/getSimulationDetails/get-simulation-details.controller';
import { GetSimulationDetailsHandler } from './features/getSimulationDetails/get-simulation-details.handler';
import { ExportSimulationPdfController } from './features/exportSimulationPdf/export-simulation-pdf.controller';
import { ExportSimulationPdfHandler } from './features/exportSimulationPdf/export-simulation-pdf.handler';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Simulation,
      SimulationResult,
      SelfFundingProgram,
    ]),
    AssetsModule,
    FinancialProductsModule,
    PortfoliosModule,
    UsersModule,
    MarketModule,
    InvestmentsModule,
    MaintenancesModule,
  ],
  controllers: [
    CalculateFinancedController,
    CalculateSelfFundingController,
    SaveSimulationController,
    GetUserSimulationsController,
    GetSimulationDetailsController,
    ExportSimulationPdfController,
  ],
  providers: [
    CalculateFinancedHandler,
    CalculateSelfFundingHandler,
    SaveSimulationHandler,
    GetUserSimulationsHandler,
    GetSimulationDetailsHandler,
    ExportSimulationPdfHandler,
  ],
  exports: [TypeOrmModule, GetSimulationDetailsHandler],
})
export class SimulationsModule {}
