// server/src/database/seeds/index-rate.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { IndexRate } from 'src/common/entities/index-rate.entity';

export default class IndexRateSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(IndexRate);

    const rates = [
      { name: '3M EURIBOR', current_value: 2.939 },
      { name: '6M EURIBOR', current_value: 3.162 },
      { name: '12M EURIBOR', current_value: 3.352 },
      { name: 'Fiksna stopa', current_value: 0.0 },
    ];

    await repository.upsert(rates, ['name']);

    console.log('IndexRateSeeder: Seeded index rates.');
  }
}
