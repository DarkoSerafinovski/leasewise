// server/src/database/seeds/market-depreciation.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { MarketDepreciation } from '../../common/entities/market-depreciation.entity';

export default class MarketDepreciationSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(MarketDepreciation);

    const categories = [
      {
        category_name: 'Nova vozila',
        year_1_pct: 0.2,
        annual_avg_pct: 0.12,
        is_appreciation: false,
      },
      {
        category_name: 'Polovna vozila (3-5 god)',
        year_1_pct: 0.1,
        annual_avg_pct: 0.08,
        is_appreciation: false,
      },
      {
        category_name: 'Komercijalna nekretnina',
        year_1_pct: 0.02,
        annual_avg_pct: 0.015,
        is_appreciation: false,
      },
      {
        category_name: 'Stambena nekretnina',
        year_1_pct: 0.01,
        annual_avg_pct: 0.005,
        is_appreciation: true,
      },
    ];

    await repository.upsert(categories, ['category_name']);

    console.log(
      'MarketDepreciationSeeder: Seeded market depreciation categories.',
    );
  }
}
