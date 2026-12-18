import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { AssetType } from 'src/common/entities/asset.entity';
import { ProductEligibility } from 'src/common/entities/product-eligibility.entity';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';

export default class ProductEligibilitySeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const eligibilityRepo = dataSource.getRepository(ProductEligibility);
    const productRepo = dataSource.getRepository(FinancialProduct);

    const products = await productRepo.find();

    for (const product of products) {
      const assetTypes = [AssetType.VEHICLE, AssetType.PROPERTY];

      for (const type of assetTypes) {
        const eligibility = eligibilityRepo.create({
          product: product,
          asset_type: type,
          min_asset_value: 1000,
          max_asset_value: type === AssetType.VEHICLE ? 100000 : 500000,
          max_asset_age: type === AssetType.VEHICLE ? 10 : 30,
          is_allowed: true,
        });

        await eligibilityRepo.save(eligibility);
      }
    }
    console.log(
      'ProductEligibilitySeeder: Seeded eligibility rules for all products.',
    );
  }
}
