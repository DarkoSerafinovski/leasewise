// server/src/database/seeds/market-correlation.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { faker } from '@faker-js/faker';
import { MarketInstrument } from 'src/common/entities/market-instrument.entity';
import { MarketCorrelation } from 'src/common/entities/market-correlations.entity';

export default class MarketCorrelationSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const instrumentRepo = dataSource.getRepository(MarketInstrument);
    const correlationRepo = dataSource.getRepository(MarketCorrelation);

    const instruments = await instrumentRepo.find();

    if (instruments.length < 2) return;

    for (let i = 0; i < instruments.length; i++) {
      for (let j = i + 1; j < instruments.length; j++) {
        const instA = instruments[i];
        const instB = instruments[j];

        const correlation = correlationRepo.create({
          instrument_a_id: instA.id,
          instrument_b_id: instB.id,
          correlation_coefficient: faker.number.float({
            min: -1,
            max: 1,
            fractionDigits: 2,
          }),
          last_calculated: new Date(),
        });

        await correlationRepo.save(correlation);
      }
    }

    console.log('MarketCorrelationSeeder: Seeded correlation matrix.');
  }
}
