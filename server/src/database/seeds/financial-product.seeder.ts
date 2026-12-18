// server/src/database/seeds/financial-product.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';

import { faker } from '@faker-js/faker';
import {
  FinancialProduct,
  ProductType,
} from 'src/common/entities/financial-product.entity';
import { Provider } from 'src/common/entities/provider.entity';

export default class FinancialProductSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const productRepo = dataSource.getRepository(FinancialProduct);
    const providerRepo = dataSource.getRepository(Provider);

    const providers = await providerRepo.find();

    if (providers.length === 0) {
      console.warn(
        'FinancialProductSeeder: No providers found. Skipping seed.',
      );
      return;
    }

    const types = Object.values(ProductType);

    for (const provider of providers) {
      // Svakom provajderu dodajemo 2 nasumična produkta
      for (let i = 0; i < 2; i++) {
        const product = productRepo.create({
          provider_id: provider.id,
          product_type: faker.helpers.arrayElement(types),
          max_dti_allowed: faker.number.float({ min: 0.3, max: 0.6 }), // između 30% i 60%
          currency: 'EUR',
          is_active: true,
        });

        await productRepo.save(product);
      }
    }
    console.log('FinancialProductSeeder: Seeded financial products.');
  }
}
