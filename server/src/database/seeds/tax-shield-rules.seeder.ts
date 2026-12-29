import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { TaxShieldRule } from 'src/common/entities/tax-shield-rule.entity';
import {
  FinancialProduct,
  ProductType,
} from 'src/common/entities/financial-product.entity';

/**
 * Deo rate koji je rashod firme (kamata + poreska amortizacija), u %.
 * PDV se ne odbija: katalog sadrži putnička vozila, a za njih odbitka po pravilu
 * nema (član 29 Zakona o PDV). U rati kredita PDV-a nema.
 */
const EXPENSE_RECOGNITION_PCT: Record<ProductType, number> = {
  [ProductType.OPERATING_LEASE]: 100,
  // Vozilo: 15% godišnje (III grupa), pa se za 7 godina otpiše u celini.
  [ProductType.FINANCIAL_LEASE]: 100,
  // Isto vozilo, ali za 71 mesec se otpiše oko 89%.
  [ProductType.CASH_LOAN]: 90,
  // Nekretnina: 2,5% godišnje tokom 30 godina, uz kamatu.
  [ProductType.MORTGAGE]: 85,
};

export default class TaxShieldRuleSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const taxRepo = dataSource.getRepository(TaxShieldRule);
    const productRepo = dataSource.getRepository(FinancialProduct);

    const products = await productRepo.find();

    for (const product of products) {
      const taxRule = taxRepo.create({
        product_id: product.id,
        vat_deductible_pct: 0,
        expense_recognition_pct: EXPENSE_RECOGNITION_PCT[product.product_type],
        depreciation_acceleration_allowed: false,
        is_off_balance_sheet:
          product.product_type === ProductType.OPERATING_LEASE,
      });

      await taxRepo.save(taxRule);
    }
    console.log('TaxShieldRuleSeeder: Seeded tax rules for all products.');
  }
}
