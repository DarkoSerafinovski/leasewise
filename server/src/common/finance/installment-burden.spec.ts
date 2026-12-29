import { buildInstallmentBurden } from './installment-burden';

const base = {
  income: { monthlyNetIncome: 1_500, source: 'individual' as const },
  monthlyPayment: 450,
  months: 60,
  paymentAfterRateRise: null,
};

describe('buildInstallmentBurden', () => {
  it('bez rasta plate udeo ostaje isti, a uz rast pada jednom godišnje', () => {
    const result = buildInstallmentBurden(base);
    expect(result?.scenarios.map((s) => s.growthPct)).toEqual([0, 3, 6]);
    const [flat, inflation, faster] = result?.scenarios ?? [];
    expect(flat.yearlySharePct).toEqual([30, 30, 30, 30, 30]);
    expect(inflation.yearlySharePct[0]).toBe(30);
    expect(inflation.yearlySharePct[4]).toBeCloseTo(30 / 1.03 ** 4, 2);
    expect(faster.yearlySharePct[4]).toBeCloseTo(30 / 1.06 ** 4, 2);
    expect(result?.rateRise).toBeNull();
  });

  it('nepotpuna godina se računa kao godina', () => {
    const result = buildInstallmentBurden({ ...base, months: 13 });
    expect(result?.scenarios[0].yearlySharePct).toHaveLength(2);
  });

  it('uz promenljivu kamatu daje i višu ratu', () => {
    expect(
      buildInstallmentBurden({ ...base, paymentAfterRateRise: 480 })?.rateRise,
    ).toEqual({ ratePp: 2, monthlyPayment: 480, sharePct: 32 });
  });

  it('nema ga za firme, bez plate i kada nema rate', () => {
    const income = (
      monthlyNetIncome: number | null,
      source: 'individual' | 'business' | 'none',
    ) =>
      buildInstallmentBurden({ ...base, income: { monthlyNetIncome, source } });
    expect(income(5_000, 'business')).toBeNull();
    expect(income(null, 'none')).toBeNull();
    expect(income(0, 'individual')).toBeNull();
    expect(buildInstallmentBurden({ ...base, monthlyPayment: 0 })).toBeNull();
  });
});
