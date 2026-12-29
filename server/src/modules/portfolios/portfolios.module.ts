import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InvestmentPortfolio } from '../../common/entities/investment-portfolio.entity';
import { PortfolioComposition } from '../../common/entities/portfolio-composition.entity';
import { SelfFundingProgram } from '../../common/entities/self-funding-program.entity';
import { CreatePortfolioController } from './features/createPortfolio/create-portfolio.controller';
import { CreatePortfolioHandler } from './features/createPortfolio/create-portfolio.handler';
import { FindOnePortfolioController } from './features/findOnePortfolio/find-one-portfolio.controller';
import { FindOnePortfolioHandler } from './features/findOnePortfolio/find-one-portfolio.handler';
import { FindAllPortfoliosHandler } from './features/findAllPortfolios/find-all-portfolios.handler';
import { FindAllPortfoliosController } from './features/findAllPortfolios/find-all-portfolios.controller';
import { UpdatePortfolioController } from './features/updatePortfolio/update-portfolio.controller';
import { UpdatePortfolioHandler } from './features/updatePortfolio/update-portfolio.handler';
import { DeletePortfolioController } from './features/removePortfolio/delete-portfolio.controller';
import { DeletePortfolioHandler } from './features/removePortfolio/delete-portfolio.handler';
import { ToggleActivePortfolioHandler } from './features/toggleActiveStatus/toggle-active-portfolio.handler';
import { ToggleActivePortfolioController } from './features/toggleActiveStatus/toggle-active-portfolio.controller';
import { AssertPortfolioAccessHandler } from './features/assertPortfolioAccess/assert-portfolio-access.handler';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InvestmentPortfolio,
      PortfolioComposition,
      SelfFundingProgram,
    ]),
  ],
  controllers: [
    CreatePortfolioController,
    FindAllPortfoliosController,
    FindOnePortfolioController,
    UpdatePortfolioController,
    DeletePortfolioController,
    ToggleActivePortfolioController,
  ],
  providers: [
    CreatePortfolioHandler,
    FindOnePortfolioHandler,
    FindAllPortfoliosHandler,
    UpdatePortfolioHandler,
    DeletePortfolioHandler,
    ToggleActivePortfolioHandler,
    AssertPortfolioAccessHandler,
  ],
  exports: [TypeOrmModule, AssertPortfolioAccessHandler],
})
export class PortfoliosModule {}
