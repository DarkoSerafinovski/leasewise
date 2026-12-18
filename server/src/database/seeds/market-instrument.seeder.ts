// server/src/database/seeds/market-instrument.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';

import { faker } from '@faker-js/faker';
import {
  AssetClass,
  MarketInstrument,
} from 'src/common/entities/market-instrument.entity';

export default class MarketInstrumentSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const instrumentRepo = dataSource.getRepository(MarketInstrument);

    const instruments = [
      {
        ticker: 'VWCE',
        name: 'Vanguard FTSE All-World',
        class: AssetClass.EQUITY,
      },
      {
        ticker: 'EUNL',
        name: 'iShares Core MSCI World',
        class: AssetClass.EQUITY,
      },
      {
        ticker: 'EUNA',
        name: 'iShares Core Global Aggregate Bond',
        class: AssetClass.FIXED_INCOME,
      },
      {
        ticker: 'SGLD',
        name: 'iShares Physical Gold',
        class: AssetClass.COMMODITY,
      },
      { ticker: 'BTC', name: 'Bitcoin', class: AssetClass.CRYPTO },
    ];

    for (const inst of instruments) {
      // Proveravamo da li već postoji zbog 'unique: true' na ticker-u
      const existing = await instrumentRepo.findOneBy({ ticker: inst.ticker });

      if (!existing) {
        const instrument = instrumentRepo.create({
          ticker: inst.ticker,
          name: inst.name,
          asset_class: inst.class,
          expense_ratio_pct: faker.number.float({
            min: 0.05,
            max: 0.5,
            fractionDigits: 3,
          }),

          // Kaskadno kreiranje yield-a
          yields: {
            avg_yield_5y: faker.number.float({
              min: 2,
              max: 15,
              fractionDigits: 2,
            }),
            avg_yield_10y: faker.number.float({
              min: 2,
              max: 12,
              fractionDigits: 2,
            }),
            avg_yield_20y: faker.number.float({
              min: 3,
              max: 10,
              fractionDigits: 2,
            }),
            standard_deviation: faker.number.float({
              min: 5,
              max: 25,
              fractionDigits: 2,
            }),
            worst_year_drawdown: faker.number.float({
              min: -40,
              max: -5,
              fractionDigits: 2,
            }),
          },
        });

        await instrumentRepo.save(instrument);
      }
    }

    console.log('MarketInstrumentSeeder: Seeded instruments and yields.');
  }
}
