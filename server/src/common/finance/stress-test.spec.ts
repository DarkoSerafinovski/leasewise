import { calculateAnnuityPayment } from './loan-math';
import { resolveInvestmentCostRates } from './investment-account';
import { runSelfFundingPath } from './self-funding-path';
import { runStressTests, type StressTestBaseInput } from './stress-test';

const principal = 20_000;
const rate = 6;
const n = 48;
const costs = resolveInvestmentCostRates();
const payment = Number(calculateAnnuityPayment(principal, rate, n).toFixed(2));

function base(
  overrides: Partial<StressTestBaseInput> = {},
): StressTestBaseInput {
  return {
    principal,
    monthlyPayment: payment,
    annualRatePct: rate,
    isVariableRate: true,
    loanTermMonths: n,
    bufferMonths: 3,
    costs,
    expectedAnnualReturnPct: 9,
    income: {
      monthlyNetIncome: 3_000,
      existingMonthlyDebt: 200,
      maxDtiAllowed: 0.4,
    },
    ...overrides,
  };
}

const byKey = (r: ReturnType<typeof runStressTests>, key: string) => {
  const s = r.scenarios.find((x) => x.key === key);
  if (!s) throw new Error(`nema scenarija ${key}`);
  return s;
};

describe('runStressTests', () => {
  it('osnovni scenario je deterministička putanja simulacije', () => {
    const r = runStressTests(base());
    const monthly = 0.09 / 12;
    const path = runSelfFundingPath({
      initialInvested: principal - payment * 3,
      monthlyPayment: payment,
      loanTermMonths: n,
      bufferMonths: 3,
      costs,
      monthlyReturn: () => monthly,
      opportunityMonthlyRate: monthly,
    });
    expect(r.baseline.finalPortfolioValue).toBeCloseTo(
      path.finalPortfolioValue,
      2,
    );
    expect(r.baseline.selfFundingSurvives).toBe(path.depletedMonth === null);
    expect(r.baseline.netBenefit).toBeCloseTo(
      path.portfolioEarnings -
        (payment * n - principal) -
        path.shortfallOpportunityCost,
      2,
    );
  });

  it('pad tržišta 30% je gori od 20%, a oba su gora od osnovnog scenarija', () => {
    // Visok prinos: osnovni scenario ostavlja višak u portfoliju.
    const r = runStressTests(base({ expectedAnnualReturnPct: 14 }));
    expect(r.baseline.finalPortfolioValue).toBeGreaterThan(0);
    const c20 = byKey(r, 'market_crash_20');
    const c30 = byKey(r, 'market_crash_30');
    expect(c20.finalPortfolioValue).toBeLessThan(
      r.baseline.finalPortfolioValue,
    );
    expect(c30.totalShortfall).toBeGreaterThan(c20.totalShortfall);
    expect(c30.netBenefit).toBeLessThan(c20.netBenefit);
    expect(c20.paymentIncrease).toBe(0);
  });

  it('pad tržišta koji iscrpljuje portfolio: ne opstaje, manjak i kritična ocena', () => {
    const r = runStressTests(base({ expectedAnnualReturnPct: 2 }));
    const c30 = byKey(r, 'market_crash_30');
    expect(c30.selfFundingSurvives).toBe(false);
    expect(c30.totalShortfall).toBeGreaterThan(0);
    expect(c30.shortfallIncreaseVsBaseline).toBeGreaterThan(0);
    expect(c30.severity).toBe('critical');
    expect(c30.summary).toContain('ne opstaje');
    expect(r.worstScenarioKey).not.toBeNull();
  });

  it('skok stope +2 p.p. povećava ratu kod varijabilne stope', () => {
    const r = runStressTests(base({ expectedAnnualReturnPct: 14 }));
    const shock = byKey(r, 'rate_shock_2pp');
    const expected = calculateAnnuityPayment(principal, rate + 2, n);
    expect(shock.monthlyPayment).toBeCloseTo(expected, 2);
    expect(shock.paymentIncrease).toBeGreaterThan(0);
    expect(shock.finalPortfolioValue).toBeLessThan(
      r.baseline.finalPortfolioValue,
    );
  });

  it('fiksna stopa: skok referentne stope ne menja ratu (uz napomenu)', () => {
    const shock = byKey(
      runStressTests(base({ isVariableRate: false })),
      'rate_shock_2pp',
    );
    expect(shock.paymentIncrease).toBe(0);
    expect(shock.notes[0]).toContain('fiksnu');
    expect(shock.severity).toBe('ok');
  });

  it('pad prihoda: ista putanja portfolija, DTI sa umanjenim prihodom', () => {
    const r = runStressTests(base());
    const drop = byKey(r, 'income_drop_30');
    expect(drop.finalPortfolioValue).toBe(r.baseline.finalPortfolioValue);
    expect(drop.incomeImpact?.incomeAfterShock).toBe(2_100);
    expect(drop.incomeImpact?.dtiAfterShockPct).toBeCloseTo(
      ((200 + payment) / 2_100) * 100,
      2,
    );
    const loss = byKey(r, 'income_loss_100');
    expect(loss.incomeImpact?.dtiAfterShockPct).toBeNull();
    expect(loss.incomeImpact?.withinDtiLimit).toBe(false);
    expect(loss.severity).toBe('warning');
  });

  it('firma: pad prihoda se poredi sa pokrivenošću rata', () => {
    const drop = byKey(
      runStressTests(
        base({
          income: {
            monthlyNetIncome: 3_000,
            existingMonthlyDebt: 200,
            maxDtiAllowed: 0.8,
            isBusiness: true,
          },
        }),
      ),
      'income_drop_30',
    );
    expect(drop.summary).toContain('zarada pokriva sve rate');
    expect(drop.summary).not.toContain('DTI');
  });

  it('bez podatka o prihodu: uticaj na DTI nije proveren (null + napomena)', () => {
    const drop = byKey(
      runStressTests(base({ income: null })),
      'income_drop_30',
    );
    expect(drop.incomeImpact).toBeNull();
    expect(drop.notes.join(' ')).toContain('Prihod');
  });

  it('kombinovani scenario je najmanje povoljan od pojedinačnih tržišnih šokova', () => {
    const r = runStressTests(base());
    const combined = byKey(r, 'combined');
    expect(combined.finalPortfolioValue).toBeLessThanOrEqual(
      byKey(r, 'market_crash_20').finalPortfolioValue,
    );
    expect(combined.paymentIncrease).toBeGreaterThan(0);
    expect(combined.incomeImpact).not.toBeNull();
  });

  it('rata koja premašuje glavnicu za početni bafer: manjak već u mesecu 0', () => {
    const shock = runStressTests(
      base({
        principal: 1_000,
        monthlyPayment: 330,
        bufferMonths: 3,
        loanTermMonths: 3,
      }),
      [{ key: 'big', label: 'Veliki skok', rateShockPp: 50 }],
    ).scenarios[0];
    expect(shock.depletedMonth).toBe(0);
    expect(shock.selfFundingSurvives).toBe(false);
  });
});
