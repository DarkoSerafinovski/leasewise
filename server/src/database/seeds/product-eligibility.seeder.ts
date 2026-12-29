import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { AssetType } from 'src/common/entities/asset.entity';
import { ProductEligibility } from 'src/common/entities/product-eligibility.entity';
import {
  FinancialProduct,
  ProductType,
} from 'src/common/entities/financial-product.entity';

/** Lizing i keš kredit su za vozila, a stambeni kredit za nekretnine. */
const RULES: Record<
  ProductType,
  { assetType: AssetType; min: number; max: number; maxAge: number }
> = {
  [ProductType.CASH_LOAN]: {
    assetType: AssetType.VEHICLE,
    min: 1000,
    max: 50000,
    maxAge: 20,
  },
  [ProductType.FINANCIAL_LEASE]: {
    assetType: AssetType.VEHICLE,
    min: 5000,
    max: 150000,
    maxAge: 8,
  },
  [ProductType.OPERATING_LEASE]: {
    assetType: AssetType.VEHICLE,
    min: 10000,
    max: 150000,
    maxAge: 5,
  },
  [ProductType.MORTGAGE]: {
    assetType: AssetType.PROPERTY,
    min: 20000,
    max: 500000,
    maxAge: 50,
  },
};

export default class ProductEligibilitySeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const eligibilityRepo = dataSource.getRepository(ProductEligibility);
    const productRepo = dataSource.getRepository(FinancialProduct);

    const products = await productRepo.find();

    for (const product of products) {
      const rule = RULES[product.product_type];
      const eligibility = eligibilityRepo.create({
        product: product,
        asset_type: rule.assetType,
        min_asset_value: rule.min,
        max_asset_value: rule.max,
        max_asset_age: rule.maxAge,
        is_allowed: true,
      });

      await eligibilityRepo.save(eligibility);
    }
    console.log(
      'ProductEligibilitySeeder: Seeded eligibility rules for all products.',
    );
  }
}
