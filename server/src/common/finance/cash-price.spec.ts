import { ProductType } from 'src/common/entities/financial-product.entity';
import { buildCashPrice } from './cash-price';
import { evaluatePlan, type FinancingPlan } from './financing-plan';

const plan: FinancingPlan = {
  scenario: 'financed',
  assetPrice: 30_000,
  productType: ProductType.CASH_LOAN,
  annualRatePct: 6,
  processingFeePct: 1,
  downPaymentPct: 20,
  months: 60,
  bufferMonths: 2,
  costs: { taxPct: 15, feePct: 0.5 },
  vehicleValueAt: () => 15_000,
};

describe('buildCashPrice', () => {
  it('uzima bolju ponudu, a zarada i trošak finansiranja daju razliku', () => {
    const result = buildCashPrice(
      [
        { way: 'cash', plan: null },
        { way: 'loan', plan: { ...plan, annualRatePct: 9 } },
        { way: 'financial_lease', plan },
      ],
      12,
    );
    expect(result?.way).toBe('financial_lease');
    expect(result?.freedMoney).toBe(24_000);
    for (const o of result?.outcomes ?? []) {
      expect(o.extraEarnings - (result?.financingCost ?? 0)).toBeCloseTo(
        o.advantageVsCash,
        1,
      );
    }
  });

  it('bez prinosa keš štedi bar kamatu i obradu', () => {
    const result = buildCashPrice([{ way: 'loan', plan }], 8);
    const flat = result?.outcomes[2];
    expect(flat?.annualReturnPct).toBe(0);
    expect(flat?.advantageVsCash).toBeLessThanOrEqual(
      -(result?.financingCost ?? 0) + 0.01,
    );
  });

  it('od prelomnog prinosa finansiranje je bolje', () => {
    const limit = buildCashPrice([{ way: 'loan', plan }], 8)
      ?.breakEvenReturnPct as number;
    expect(evaluatePlan(plan, limit).advantageVsCash).toBeGreaterThanOrEqual(0);
    expect(evaluatePlan(plan, limit - 0.02).advantageVsCash).toBeLessThan(0);
  });

  it('nema ga bez ponude, a isti prinosi se ne ponavljaju', () => {
    expect(buildCashPrice([{ way: 'cash', plan: null }], 8)).toBeNull();
    expect(buildCashPrice([{ way: 'loan', plan }], -2)?.outcomes).toHaveLength(
      1,
    );
  });
});
