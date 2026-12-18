// server/src/database/seeds/product-condition.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { faker } from '@faker-js/faker';
import { ProductCondition } from 'src/common/entities/product-condition.entity';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { IndexRate } from 'src/common/entities/index-rate.entity';

export default class ProductConditionSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const conditionRepo = dataSource.getRepository(ProductCondition);
    const productRepo = dataSource.getRepository(FinancialProduct);
    const indexRepo = dataSource.getRepository(IndexRate);

    const products = await productRepo.find();
    const indices = await indexRepo.find();

    for (const product of products) {
      // Nasumično biramo indeks (npr. EURIBOR ili fiksni)
      const randomIndex = faker.helpers.arrayElement(indices);
      const isVar = randomIndex.name !== 'Fiksna stopa';

      const condition = conditionRepo.create({
        product_id: product.id,
        is_variable: isVar,
        index_rate_id: randomIndex.id,
        nominal_interest_rate: faker.number.float({
          min: 2,
          max: 8,
          fractionDigits: 2,
        }),
        margin: isVar
          ? faker.number.float({ min: 1, max: 4, fractionDigits: 2 })
          : 0,
        min_down_payment_pct: faker.helpers.arrayElement([0, 10, 20, 30]),
        max_tenure_months: faker.helpers.arrayElement([12, 24, 36, 48, 60, 72]),
        effective_interest_rate: faker.number.float({
          min: 3,
          max: 10,
          fractionDigits: 2,
        }),
        processing_fee_pct: faker.number.float({
          min: 0.5,
          max: 2.0,
          fractionDigits: 2,
        }),
        residual_value_pct: faker.helpers.arrayElement([0, 10, 20]),
      });

      await conditionRepo.save(condition);
    }
    console.log('ProductConditionSeeder: Seeded product conditions.');
  }
}
