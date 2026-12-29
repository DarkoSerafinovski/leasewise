// server/src/database/seeds/market-correlation.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { MarketInstrument } from 'src/common/entities/market-instrument.entity';
import { MarketCorrelation } from 'src/common/entities/market-correlations.entity';
import { MARKET_INSTRUMENTS } from './market-instrument.data';

export default class MarketCorrelationSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const instrumentRepo = dataSource.getRepository(MarketInstrument);
    const correlationRepo = dataSource.getRepository(MarketCorrelation);

    const instruments = await instrumentRepo.find();
    const idByTicker = new Map(instruments.map((i) => [i.ticker, i.id]));

    for (const [index, instrument] of MARKET_INSTRUMENTS.entries()) {
      const instrumentId = idByTicker.get(instrument.ticker);
      if (!instrumentId) continue;

      const rows = instrument.correlations.flatMap((coefficient, other) => {
        const otherId = idByTicker.get(MARKET_INSTRUMENTS[other].ticker);
        if (!otherId || other >= index) return [];
        return [
          {
            instrument_a_id: otherId,
            instrument_b_id: instrumentId,
            correlation_coefficient: coefficient,
            last_calculated: new Date(),
          },
        ];
      });
      await correlationRepo.save(rows);
    }

    console.log('MarketCorrelationSeeder: Seeded correlation matrix.');
  }
}
