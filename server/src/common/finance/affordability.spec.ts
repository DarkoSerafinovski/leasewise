import { ProductType } from 'src/common/entities/financial-product.entity';
import {
  AFFORDABILITY_BUFFER_MONTHS as BUFFER,
  assessAffordability,
  savingsPerInstallmentEuro,
  type AffordabilityOffer,
  type Budget,
} from './affordability';
import { resolveInvestmentCostRates } from './investment-account';
import { runSelfFundingPath } from './self-funding-path';

const LEASE: AffordabilityOffer = {
  productId: 'lizing',
  productType: ProductType.FINANCIAL_LEASE,
  providerName: 'Banka',
  annualRatePct: 6,
  processingFeePct: 1,
  minDownPaymentPct: 20,
  maxTenureMonths: 84,
  maxInstallment: null,
};
const RENTAL: AffordabilityOffer = {
  ...LEASE,
  productId: 'zakup',
  productType: ProductType.OPERATING_LEASE,
  maxTenureMonths: 60,
};
const VEHICLE = {
  price: 20_000,
  holdingMonthly: 80,
  vehicleValueAt: (month: number) => 20_000 * Math.pow(0.988, month),
};

const assess = (changes: Partial<Budget> = {}, offers = [LEASE, RENTAL]) => {
  const budget: Budget = {
    savings: 8_000,
    monthlyBudget: 400,
    months: 60,
    annualReturnPct: 4,
    includeRental: false,
    ...changes,
  };
  return assessAffordability(
    VEHICLE,
    offers,
    budget,
    savingsPerInstallmentEuro(budget.months, budget.annualReturnPct),
  );
};

/** Da li uloženi novac zaista plaća `payment` do kraja roka. */
const pays = (
  invested: number,
  payment: number,
  months: number,
  returnPct: number,
) =>
  runSelfFundingPath({
    initialInvested: invested - payment * Math.min(BUFFER, months),
    monthlyPayment: payment,
    loanTermMonths: months,
    bufferMonths: BUFFER,
    costs: resolveInvestmentCostRates(),
    monthlyReturn: () => returnPct / 1200,
    opportunityMonthlyRate: returnPct / 1200,
  }).depletedMonth === null;

describe('savingsPerInstallmentEuro', () => {
  it.each([
    [12, 0],
    [37, 4],
    [60, 4],
    [84, 15],
  ])('%i meseci, prinos %i%%: granica važi za svaki iznos rate', (n, pct) => {
    const perEuro = savingsPerInstallmentEuro(n, pct);
    for (const payment of [50, 234.44, 1_800]) {
      expect(pays(payment * perEuro + 0.01, payment, n, pct)).toBe(true);
      expect(pays(payment * perEuro * 0.999, payment, n, pct)).toBe(false);
    }
  });
});

describe('assessAffordability', () => {
  it('doplata je tačno ono što uloženi novac ne pokriva', () => {
    const { status, plan, monthlyFromPocket } = assess();
    expect(status).toBe('with_contribution');
    if (!plan) throw new Error('Nema plana');
    const covered = plan.monthlyPayment - plan.contribution;
    expect(pays(plan.invested, covered - 0.02, 60, 4)).toBe(true);
    expect(pays(plan.invested, covered + 0.1, 60, 4)).toBe(false);
    expect(plan.upfront + plan.invested).toBeCloseTo(8_000, 2);
    expect(monthlyFromPocket).toBeCloseTo(plan.contribution + 80, 2);
  });

  it('sa dovoljno ušteđevine uloženi novac plaća sve rate', () => {
    const { status, plan, monthlyFromPocket } = assess({ savings: 25_000 });
    expect(status).toBe('self_funded');
    expect(plan?.contribution).toBe(0);
    // Kada je sve pokriveno, uzima se najmanje učešće.
    expect(plan?.downPaymentPct).toBe(20);
    expect(monthlyFromPocket).toBe(80);
  });

  it('servisi i osiguranje ulaze u mesečni iznos', () => {
    const { status, missing } = assess({ savings: 25_000, monthlyBudget: 50 });
    expect(status).toBe('out_of_reach');
    // Veća ušteđevina ne pomaže, jer se servisi plaćaju iz džepa.
    expect(missing).toEqual({ savings: null, monthly: 30 });
  });

  it('kada nedostaje novca, bilo koji od dva predloga je dovoljan', () => {
    const budget = { savings: 5_000, monthlyBudget: 200 };
    const { status, missing } = assess(budget);
    expect(status).toBe('out_of_reach');
    const savings = missing?.savings ?? NaN;
    const monthly = missing?.monthly ?? NaN;
    const statusWith = (changes: Partial<Budget>) =>
      assess({ ...budget, ...changes }).status;
    expect(statusWith({ savings: 5_000 + savings })).not.toBe('out_of_reach');
    expect(statusWith({ savings: 5_000 + savings - 5 })).toBe('out_of_reach');
    expect(statusWith({ monthlyBudget: 200 + monthly })).toBe(
      'with_contribution',
    );
    expect(statusWith({ monthlyBudget: 200 + monthly - 2 })).toBe(
      'out_of_reach',
    );
  });

  it('bez novca za učešće veći mesečni iznos ne pomaže', () => {
    expect(assess({ savings: 1_000 }).missing?.monthly).toBeNull();
  });

  it('zakup se nudi samo kada korisnik pristaje da vrati vozilo', () => {
    expect(assess().plan?.productId).toBe('lizing');
    const { plan } = assess({ includeRental: true });
    expect(plan?.productId).toBe('zakup');
    expect(plan?.vehicleReturned).toBe(true);
  });

  it('bez ponude za taj rok ostaje samo keš', () => {
    const noOffer = { ...LEASE, maxTenureMonths: 48 };
    expect(assess({ savings: 20_000 }, [noOffer])).toMatchObject({
      status: 'cash_only',
      canPayCash: true,
      plan: null,
      monthlyFromPocket: 80,
    });
    expect(assess({ savings: 15_000 }, [noOffer])).toMatchObject({
      status: 'out_of_reach',
      missing: { savings: 5_000, monthly: null },
    });
  });
});

describe('granica prihoda', () => {
  const withLimit = (maxInstallment: number, changes: Partial<Budget> = {}) =>
    assess(changes, [{ ...LEASE, maxInstallment }]);

  it('bira veće učešće kada rata uz najmanje prelazi granicu', () => {
    const free = assess({ savings: 30_000, annualReturnPct: 8 });
    const limited = withLimit(200, { savings: 30_000, annualReturnPct: 8 });
    expect(free.plan!.monthlyPayment).toBeGreaterThan(200);
    expect(limited.plan!.monthlyPayment).toBeLessThanOrEqual(200);
    expect(limited.plan!.downPaymentPct).toBeGreaterThan(
      free.plan!.downPaymentPct,
    );
    expect(limited.isLimitedByIncome).toBe(false);
  });

  it('kaže da je razlog prihod samo kada bi bez njega moglo', () => {
    expect(assess().status).toBe('with_contribution');
    const limited = withLimit(100);
    expect(limited).toMatchObject({
      status: 'out_of_reach',
      isLimitedByIncome: true,
    });
    // Veća ušteđevina znači veće učešće, pa i ratu koja staje u granicu.
    const more = 8_000 + limited.missing!.savings!;
    expect(withLimit(100, { savings: more }).status).not.toBe('out_of_reach');
    expect(limited.missing!.monthly).toBeNull();
    expect(withLimit(100, { monthlyBudget: 0 }).isLimitedByIncome).toBe(false);
  });

  it('kupovina za keš ne zavisi od prihoda', () => {
    expect(withLimit(0, { savings: 25_000 })).toMatchObject({
      status: 'cash_only',
      isLimitedByIncome: true,
    });
  });
});
