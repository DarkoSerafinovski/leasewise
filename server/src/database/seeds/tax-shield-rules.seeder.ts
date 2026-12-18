import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { faker } from '@faker-js/faker';
import { TaxShieldRule } from 'src/common/entities/tax-shield-rule.entity';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';

export default class TaxShieldRuleSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const taxRepo = dataSource.getRepository(TaxShieldRule);
    const productRepo = dataSource.getRepository(FinancialProduct);

    const products = await productRepo.find();

    for (const product of products) {
      const taxRule = taxRepo.create({
        product_id: product.id,
        vat_deductible_pct: faker.helpers.arrayElement([0.0, 20.0, 100.0]),
        expense_recognition_pct: faker.helpers.arrayElement([
          50.0, 80.0, 100.0,
        ]),
        depreciation_acceleration_allowed: faker.datatype.boolean(),
        is_off_balance_sheet: faker.datatype.boolean(),
      });

      await taxRepo.save(taxRule);
    }
    console.log('TaxShieldRuleSeeder: Seeded tax rules for all products.');
  }
}
