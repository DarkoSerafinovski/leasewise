// server/src/database/seeds/market-instrument.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';

import { MarketInstrument } from 'src/common/entities/market-instrument.entity';
import { MARKET_INSTRUMENTS } from './market-instrument.data';

export default class MarketInstrumentSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const instrumentRepo = dataSource.getRepository(MarketInstrument);

    for (const inst of MARKET_INSTRUMENTS) {
      // Proveravamo da li već postoji zbog 'unique: true' na ticker-u
      const existing = await instrumentRepo.findOneBy({ ticker: inst.ticker });

      if (!existing) {
        const instrument = instrumentRepo.create({
          ticker: inst.ticker,
          name: inst.name,
          asset_class: inst.assetClass,
          expense_ratio_pct: inst.expenseRatioPct,

          // Kaskadno kreiranje yield-a
          yields: { ...inst.yields },
        });

        await instrumentRepo.save(instrument);
      }
    }

    console.log('MarketInstrumentSeeder: Seeded instruments and yields.');
  }
}
