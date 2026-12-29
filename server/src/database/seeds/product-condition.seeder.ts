// server/src/database/seeds/product-condition.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { faker } from '@faker-js/faker';
import { ProductCondition } from 'src/common/entities/product-condition.entity';
import {
  FinancialProduct,
  ProductType,
} from 'src/common/entities/financial-product.entity';
import {
  calculateAnnuityPayment,
  resolveContractAnnualRatePct,
} from 'src/common/finance/loan-math';
import { IndexRate } from 'src/common/entities/index-rate.entity';

interface ProductTerms {
  fixedRate: { min: number; max: number };
  /** Marža na EURIBOR kod varijabilnih proizvoda. */
  margin: { min: number; max: number };
  minDownPaymentPct: number[];
  maxTenureMonths: number;
  processingFeePct: number;
  residualValuePct: number[];
}

/** Okvirni uslovi na tržištu Srbije (decembar 2026), po vrsti proizvoda. */
const TERMS: Record<ProductType, ProductTerms> = {
  [ProductType.CASH_LOAN]: {
    fixedRate: { min: 8, max: 9.5 },
    margin: { min: 5, max: 6 },
    minDownPaymentPct: [0],
    maxTenureMonths: 71,
    processingFeePct: 1,
    residualValuePct: [0],
  },
  [ProductType.FINANCIAL_LEASE]: {
    fixedRate: { min: 5.2, max: 6.2 },
    margin: { min: 2.5, max: 3.2 },
    minDownPaymentPct: [10, 20],
    maxTenureMonths: 84,
    processingFeePct: 1,
    residualValuePct: [0],
  },
  [ProductType.OPERATING_LEASE]: {
    fixedRate: { min: 5.8, max: 6.5 },
    margin: { min: 2.6, max: 3.3 },
    minDownPaymentPct: [10, 15, 20],
    maxTenureMonths: 60,
    processingFeePct: 1,
    residualValuePct: [20, 25, 30],
  },
  [ProductType.MORTGAGE]: {
    fixedRate: { min: 4.7, max: 5.3 },
    margin: { min: 2.4, max: 3 },
    minDownPaymentPct: [20],
    maxTenureMonths: 360,
    processingFeePct: 0.5,
    residualValuePct: [0],
  },
};

/** EKS u %: godišnja stopa pri kojoj rate vrede koliko i iznos bez obrade. */
function effectiveRatePct(
  annualRatePct: number,
  months: number,
  feePct: number,
): number {
  const payment = calculateAnnuityPayment(1, annualRatePct, months);
  let low = 0;
  let high = 0.05;
  for (let i = 0; i < 60; i++) {
    const rate = (low + high) / 2;
    const presentValue = (payment * (1 - Math.pow(1 + rate, -months))) / rate;
    if (presentValue > 1 - feePct / 100) low = rate;
    else high = rate;
  }
  return Number(((Math.pow(1 + low, 12) - 1) * 100).toFixed(2));
}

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

      const terms = TERMS[product.product_type];
      const nominalRate = faker.number.float({
        ...(isVar ? terms.margin : terms.fixedRate),
        fractionDigits: 2,
      });
      const contractRate = resolveContractAnnualRatePct({
        nominal_interest_rate: nominalRate,
        is_variable: isVar,
        index_rate_ref: randomIndex,
      });

      const condition = conditionRepo.create({
        product_id: product.id,
        is_variable: isVar,
        index_rate_id: randomIndex.id,
        nominal_interest_rate: nominalRate,
        margin: isVar ? nominalRate : 0,
        min_down_payment_pct: faker.helpers.arrayElement(
          terms.minDownPaymentPct,
        ),
        max_tenure_months: terms.maxTenureMonths,
        effective_interest_rate: effectiveRatePct(
          contractRate,
          terms.maxTenureMonths,
          terms.processingFeePct,
        ),
        processing_fee_pct: terms.processingFeePct,
        residual_value_pct: faker.helpers.arrayElement(terms.residualValuePct),
      });

      await conditionRepo.save(condition);
    }
    console.log('ProductConditionSeeder: Seeded product conditions.');
  }
}
