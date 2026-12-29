// server/src/database/seeds/portfolio-composition.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { InvestmentPortfolio } from '../../common/entities/investment-portfolio.entity';
import { PortfolioComposition } from '../../common/entities/portfolio-composition.entity';
import { MarketInstrument } from 'src/common/entities/market-instrument.entity';
import { PORTFOLIO_TEMPLATES } from './portfolio-templates.data';

export default class PortfolioCompositionSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const portfolioRepo = dataSource.getRepository(InvestmentPortfolio);
    const instrumentRepo = dataSource.getRepository(MarketInstrument);
    const compositionRepo = dataSource.getRepository(PortfolioComposition);

    const portfolios = await portfolioRepo.find();
    const instruments = await instrumentRepo.find();

    if (portfolios.length === 0 || instruments.length === 0) return;

    const idByTicker = new Map(instruments.map((i) => [i.ticker, i.id]));

    for (const portfolio of portfolios) {
      const template = PORTFOLIO_TEMPLATES[portfolio.name] ?? {};
      const rows = Object.entries(template).map(([ticker, allocation]) => {
        const instrumentId = idByTicker.get(ticker);
        if (!instrumentId) throw new Error(`Nema instrumenta ${ticker}.`);
        return {
          portfolio_id: portfolio.id,
          instrument_id: instrumentId,
          allocation_pct: allocation,
        };
      });
      await compositionRepo.save(rows);
    }

    console.log('PortfolioCompositionSeeder: Seeded portfolio compositions.');
  }
}
