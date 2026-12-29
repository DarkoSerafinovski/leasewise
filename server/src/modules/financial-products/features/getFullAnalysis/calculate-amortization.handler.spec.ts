import type { Repository } from 'typeorm';
import type { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { CalculateAmortizationHandler } from './calculate-amortization.handler';

type ConditionsOverride = Partial<{
  nominal_interest_rate: number | string;
  effective_interest_rate: number | string;
  is_variable: boolean;
  index_rate_ref: { current_value: number | string } | null;
  max_tenure_months: number;
}>;

function productWithConditions(
  overrides: ConditionsOverride = {},
): FinancialProduct {
  return {
    id: 'prod-1',
    conditions: {
      nominal_interest_rate: '6.00',
      effective_interest_rate: '9.99',
      is_variable: false,
      index_rate_ref: null,
      max_tenure_months: 60,
      min_down_payment_pct: '0',
      ...overrides,
    },
  } as unknown as FinancialProduct;
}

function amortizationHandlerFor(
  product: FinancialProduct,
): CalculateAmortizationHandler {
  const repo = {
    findOne: jest.fn().mockResolvedValue(product),
  } as unknown as Repository<FinancialProduct>;
  return new CalculateAmortizationHandler(repo);
}

describe('CalculateAmortizationHandler', () => {
  it('računa ratu iz nominalne stope, a ne iz EKS-a', async () => {
    const handler = amortizationHandlerFor(productWithConditions());
    const result = await handler.execute('prod-1', {
      assetPrice: 12_000,
      downPayment: 2_000,
      loanTermMonths: 12,
    });
    expect(result.annualRate).toBe(6);
    expect(result.principal).toBe(10_000);
    expect(result.monthlyPayment).toBeCloseTo(860.66, 2);
    expect(result.totalInterest).toBeCloseTo(327.97, 1);
  });

  it('kamata 0%: linearna otplata, bez NaN', async () => {
    const handler = amortizationHandlerFor(
      productWithConditions({ nominal_interest_rate: '0.00' }),
    );
    const result = await handler.execute('prod-1', {
      assetPrice: 12_000,
      downPayment: 0,
      loanTermMonths: 24,
    });
    expect(result.monthlyPayment).toBe(500);
    expect(result.totalRepayment).toBe(12_000);
    expect(result.totalInterest).toBe(0);
  });

  it('varijabilna stopa: nominalna + indeks', async () => {
    const handler = amortizationHandlerFor(
      productWithConditions({
        nominal_interest_rate: '2.00',
        is_variable: true,
        index_rate_ref: { current_value: '3.500' },
      }),
    );
    const result = await handler.execute('prod-1', {
      assetPrice: 10_000,
      downPayment: 0,
      loanTermMonths: 12,
    });
    expect(result.annualRate).toBe(5.5);
  });

  it('bez roka koristi max_tenure proizvoda', async () => {
    const handler = amortizationHandlerFor(productWithConditions());
    const result = await handler.execute('prod-1', {
      assetPrice: 10_000,
      downPayment: 0,
    });
    expect(result.tenureMonthsUsed).toBe(60);
  });

  it('odbija rok duži od max_tenure', async () => {
    const handler = amortizationHandlerFor(productWithConditions());
    await expect(
      handler.execute('prod-1', {
        assetPrice: 10_000,
        downPayment: 0,
        loanTermMonths: 61,
      }),
    ).rejects.toThrow(BusinessValidationException);
  });

  it('odbija učešće veće od cene (negativna glavnica)', async () => {
    const handler = amortizationHandlerFor(productWithConditions());
    await expect(
      handler.execute('prod-1', {
        assetPrice: 10_000,
        downPayment: 11_000,
        loanTermMonths: 12,
      }),
    ).rejects.toThrow(BusinessValidationException);
  });
});
