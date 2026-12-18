// server/src/database/seeds/credit-snapshot.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { CreditSnapshot } from '../../common/entities/credit-snapshot.entity';
import { User } from '../../common/entities/user.entity';
import { CreditScoreCategory } from '../../common/entities/credit-score-category.entity';
import { faker } from '@faker-js/faker';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';

export default class CreditSnapshotSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const snapshotRepo = dataSource.getRepository(CreditSnapshot);
    const userRepo = dataSource.getRepository(User);
    const productRepo = dataSource.getRepository(FinancialProduct);
    const categoryRepo = dataSource.getRepository(CreditScoreCategory);

    const users = await userRepo.find();
    const products = await productRepo.find();
    const categories = await categoryRepo.find();

    for (const user of users) {
      for (let i = 0; i < faker.number.int({ min: 1, max: 3 }); i++) {
        const product = faker.helpers.arrayElement(products);
        const netIncome = faker.number.float({
          min: 500,
          max: 5000,
          fractionDigits: 2,
        });
        const totalDebt = faker.number.float({
          min: 0,
          max: 1500,
          fractionDigits: 2,
        });
        const dti = totalDebt / netIncome;

        const randomScore = faker.number.float({
          min: 0,
          max: 100,
          fractionDigits: 2,
        });
        const category =
          categories.find(
            (c) =>
              randomScore >= c.min_score_threshold &&
              randomScore <= c.max_score_threshold,
          ) || categories[0];

        const snapshot = snapshotRepo.create({
          user: user,
          product: product,
          score_category: category,
          net_income_at_time: netIncome,
          total_debt_at_time: totalDebt,
          dti_ratio_at_time: dti,
          max_approved_monthly_installment: netIncome * 0.3,
          is_eligible: dti < product.max_dti_allowed,
          is_active_engagement: faker.datatype.boolean(),
          rejection_reason:
            dti >= product.max_dti_allowed
              ? 'Visok stepen zaduzenosti'
              : undefined,
        });

        await snapshotRepo.save(snapshot);
      }
    }
    console.log('CreditSnapshotSeeder: Seeded credit snapshots.');
  }
}
