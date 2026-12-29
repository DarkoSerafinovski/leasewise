import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarketInstrument } from 'src/common/entities/market-instrument.entity';
import { InstrumentYield } from 'src/common/entities/instrument-yield.entity';
import { MarketCorrelation } from 'src/common/entities/market-correlations.entity';
import { CreateFullInstrumentController } from './features/createFullInstrument/create-full-instrument.controller';
import { CreateFullInstrumentHandler } from './features/createFullInstrument/create-full-instrument.handler';
import { FindAllInstrumentsController } from './features/findAllInstruments/find-all-instruments.controller';
import { FindAllInstrumentsHandler } from './features/findAllInstruments/find-all-instruments.handler';
import { GetInstrumentDetailsHandler } from './features/getInstrumentDetails/get-instrument-details.handler';
import { GetInstrumentDetailsController } from './features/getInstrumentDetails/get-instrument-details.controller';
import { GetInstrumentByTickerController } from './features/getInstrumentByTicker/get-instrument-by-ticker.controller';
import { GetInstrumentByTickerHandler } from './features/getInstrumentByTicker/get-instrument-by-ticker.handler';
import { UpdateInstrumentHandler } from './features/updateInstrument/update-instrument.handler';
import { UpdateInstrumentController } from './features/updateInstrument/update-instrument.controller';
import { DeleteInstrumentController } from './features/deleteInstrument/delete-instrument.controller';
import { DeleteInstrumentHandler } from './features/deleteInstrument/delete-instrument.handler';
import { CreateCorrelationController } from './features/createCorrelation/create-correlation.controller';
import { CreateCorrelationHandler } from './features/createCorrelation/create-correlation.handler';
import { FindAllCorrelationsController } from './features/findAllCorrelations/find-all-correlations.controller';
import { FindAllCorrelationsHandler } from './features/findAllCorrelations/find-all-correlations.handler';
import { UpdateCorrelationController } from './features/updateCorrelation/update-correlation.controller';
import { UpdateCorrelationHandler } from './features/updateCorrelation/update-correlation.handler';
import { DeleteCorrelationHandler } from './features/deleteCorrelation/delete-correlation.handler';
import { DeleteCorrelationController } from './features/deleteCorrelation/delete-correlation.controller';
import { CalculatePortfolioReturnController } from './features/calculatePortfolioReturn/calculate-portfolio-return.controller';
import { CalculatePortfolioReturnHandler } from './features/calculatePortfolioReturn/calculate-portfolio-return.handler';
import { PreviewPortfolioController } from './features/previewPortfolio/preview-portfolio.controller';
import { PreviewPortfolioHandler } from './features/previewPortfolio/preview-portfolio.handler';
import { InvestmentPortfolio } from 'src/common/entities/investment-portfolio.entity';
import { PortfoliosModule } from '../portfolios/portfolios.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MarketInstrument,
      InstrumentYield,
      MarketCorrelation,
      InvestmentPortfolio,
    ]),
    PortfoliosModule,
  ],
  controllers: [
    CreateFullInstrumentController,
    FindAllInstrumentsController,
    GetInstrumentDetailsController,
    GetInstrumentByTickerController,
    UpdateInstrumentController,
    DeleteInstrumentController,
    CreateCorrelationController,
    FindAllCorrelationsController,
    UpdateCorrelationController,
    DeleteCorrelationController,
    CalculatePortfolioReturnController,
    PreviewPortfolioController,
  ],
  providers: [
    CreateFullInstrumentHandler,
    FindAllInstrumentsHandler,
    GetInstrumentDetailsHandler,
    GetInstrumentByTickerHandler,
    UpdateInstrumentHandler,
    DeleteInstrumentHandler,
    CreateCorrelationHandler,
    FindAllCorrelationsHandler,
    UpdateCorrelationHandler,
    DeleteCorrelationHandler,
    CalculatePortfolioReturnHandler,
    PreviewPortfolioHandler,
  ],
  exports: [TypeOrmModule, CalculatePortfolioReturnHandler],
})
export class InvestmentsModule {}
