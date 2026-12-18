// server/src/database/seeds/credit-score-category.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { CreditScoreCategory } from '../../common/entities/credit-score-category.entity';

export default class CreditScoreCategorySeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(CreditScoreCategory);

    const categories = [
      {
        grade: 'A',
        min_score_threshold: 90.0,
        max_score_threshold: 100.0,
        description: 'Odličan kreditni rejting',
      },
      {
        grade: 'B',
        min_score_threshold: 75.0,
        max_score_threshold: 89.99,
        description: 'Veoma dobar kreditni rejting',
      },
      {
        grade: 'C',
        min_score_threshold: 50.0,
        max_score_threshold: 74.99,
        description: 'Prosečan kreditni rejting',
      },
      {
        grade: 'D',
        min_score_threshold: 25.0,
        max_score_threshold: 49.99,
        description: 'Ispodprosečan kreditni rejting',
      },
      {
        grade: 'F',
        min_score_threshold: 0.0,
        max_score_threshold: 24.99,
        description: 'Loš kreditni rejting / Rizik',
      },
    ];

    await repository.upsert(categories, ['grade']);

    console.log('CreditScoreCategorySeeder: Seeded credit score categories.');
  }
}
