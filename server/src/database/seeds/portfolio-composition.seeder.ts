// server/src/database/seeds/portfolio-composition.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { InvestmentPortfolio } from '../../common/entities/investment-portfolio.entity';
import { PortfolioComposition } from '../../common/entities/portfolio-composition.entity';
import { faker } from '@faker-js/faker';
import { MarketInstrument } from 'src/common/entities/market-instrument.entity';

export default class PortfolioCompositionSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const portfolioRepo = dataSource.getRepository(InvestmentPortfolio);
    const instrumentRepo = dataSource.getRepository(MarketInstrument);
    const compositionRepo = dataSource.getRepository(PortfolioComposition);

    const portfolios = await portfolioRepo.find();
    const instruments = await instrumentRepo.find();

    if (portfolios.length === 0 || instruments.length === 0) return;

    for (const portfolio of portfolios) {
      const selectedInstruments = faker.helpers.arrayElements(instruments, {
        min: 2,
        max: 4,
      });

      const allocation = 100 / selectedInstruments.length;

      for (const instrument of selectedInstruments) {
        const composition = compositionRepo.create({
          portfolio_id: portfolio.id,
          instrument_id: instrument.id,
          allocation_pct: Number(
            (allocation + faker.number.float({ min: -5, max: 5 })).toFixed(2),
          ),
        });

        await compositionRepo.save(composition);
      }
    }

    console.log('PortfolioCompositionSeeder: Seeded portfolio compositions.');
  }
}
