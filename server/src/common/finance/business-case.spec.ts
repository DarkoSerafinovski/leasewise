import { ProductType } from 'src/common/entities/financial-product.entity';
import { buildBusinessCase, type BusinessInputs } from './business-case';
import type { FinancingPlan } from './financing-plan';

// Kamata 0%: rata je tačno 24.000 / 48 = 500.
const plan: FinancingPlan = {
  scenario: 'self_funding',
  assetPrice: 30_000,
  productType: ProductType.FINANCIAL_LEASE,
  annualRatePct: 0,
  processingFeePct: 1,
  downPaymentPct: 20,
  months: 48,
  bufferMonths: 0,
  costs: { taxPct: 15, feePct: 0.5 },
  vehicleValueAt: () => 15_000,
};

const build = (
  inputs: BusinessInputs = {},
  overrides: Partial<FinancingPlan> = {},
  taxSavingsVsCash = 0,
) => {
  const result = buildBusinessCase({
    plan: { ...plan, ...overrides },
    servicesPerMonth: 100,
    taxSavingsVsCash,
    inputs,
  });
  if (!result) throw new Error('Očekivan je obračun.');
  return result;
};

describe('buildBusinessCase: sopstveni posao', () => {
  it('uz zaradu posla jednaku kamati ishod je isti kao za keš, i posle poreza', () => {
    // Posle poreza posao donosi 8,5%, a kamata je 8,5%.
    const { ownBusiness } = build(
      { businessReturnPct: 10 },
      { annualRatePct: 8.5, processingFeePct: 0 },
    );
    expect(Math.abs(ownBusiness.own?.advantageVsCash ?? 99)).toBeLessThan(1);
    expect(ownBusiness.breakEvenReturnPct).toBeCloseTo(10, 1);
    expect(ownBusiness.freedMoney).toBe(24_000);
  });

  it('poreska ušteda finansiranja spušta prag i podiže svaki ishod', () => {
    const terms = { annualRatePct: 8.5 };
    const without = build({}, terms).ownBusiness;
    const withTax = build({}, terms, 700).ownBusiness;
    expect(withTax.breakEvenReturnPct).toBeLessThan(
      without.breakEvenReturnPct ?? 0,
    );
    withTax.outcomes.forEach((o, i) =>
      expect(
        o.advantageVsCash - without.outcomes[i].advantageVsCash,
      ).toBeCloseTo(700, 1),
    );
  });

  it('veći prinos posla daje bolji ishod, a oprezna varijanta slabiji', () => {
    const { outcomes, own } = build(
      { businessReturnPct: 15 },
      { annualRatePct: 6 },
    ).ownBusiness;
    const values = outcomes.map((o) => o.advantageVsCash);
    expect(values).toEqual([...values].sort((a, b) => a - b));
    expect(own?.cautiousAdvantageVsCash).toBeLessThan(
      own?.advantageVsCash ?? 0,
    );
  });
});

describe('buildBusinessCase: vozilo koje zarađuje', () => {
  it('računa potrebnu zaradu, pokriće rate i povraćaj učešća', () => {
    const { vehicleEarnings } = build({ vehicleMonthlyIncome: 900 });
    expect(vehicleEarnings.requiredMonthlyIncome).toBe(600);
    // 600 + (6.000 učešća + 240 obrade - 15.000 vrednosti) / 48
    expect(vehicleEarnings.breakEvenMonthlyIncome).toBe(417.5);
    expect(vehicleEarnings.own).toEqual({
      monthlyIncome: 900,
      coveragePct: 160,
      monthlyDifference: 300,
      slowMonthlyDifference: 120,
      paybackMonth: 21,
      totalResult: (900 - 417.5) * 48,
    });
  });

  it('zarada manja od troškova traži doplatu i ne vraća učešće', () => {
    const { own } = build({ vehicleMonthlyIncome: 350 }).vehicleEarnings;
    expect(own?.coveragePct).toBe(50);
    expect(own?.monthlyDifference).toBe(-250);
    expect(own?.paybackMonth).toBeNull();
    expect(
      build({ vehicleMonthlyIncome: 0 }).vehicleEarnings.own,
    ).toMatchObject({ coveragePct: 0, monthlyDifference: -600 });
  });

  it('kod zakupa na kraju nema vozila, a bez procene vrednosti nema zbira', () => {
    const rental = build({}, { productType: ProductType.OPERATING_LEASE });
    const { requiredMonthlyIncome, breakEvenMonthlyIncome } =
      rental.vehicleEarnings;
    expect(breakEvenMonthlyIncome).toBeCloseTo(
      requiredMonthlyIncome + 6_240 / 48,
      2,
    );
    const unknown = build(
      { vehicleMonthlyIncome: 900 },
      { vehicleValueAt: () => null },
    ).vehicleEarnings;
    expect(unknown.breakEvenMonthlyIncome).toBeNull();
    expect(unknown.own?.totalResult).toBeNull();
  });

  it('bez rate nema obračuna', () => {
    expect(
      buildBusinessCase({
        plan: { ...plan, downPaymentPct: 100 },
        servicesPerMonth: 100,
        taxSavingsVsCash: 0,
        inputs: {},
      }),
    ).toBeNull();
  });
});
