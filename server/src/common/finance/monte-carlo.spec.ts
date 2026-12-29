import {
  buildCorrelationModel,
  choleskyDecompose,
  createNormalSampler,
  createSeededRandom,
  MAX_MONTE_CARLO_ITERATIONS,
  percentile,
  runMonteCarlo,
  type InstrumentRiskInput,
  type MonteCarloInput,
} from './monte-carlo';
import { resolveInvestmentCostRates } from './investment-account';
import { runSelfFundingPath } from './self-funding-path';

const equity: InstrumentRiskInput = {
  id: 'eq',
  allocationPct: 60,
  expectedAnnualReturnPct: 8,
  annualVolatilityPct: 18,
};
const bonds: InstrumentRiskInput = {
  id: 'bd',
  allocationPct: 40,
  expectedAnnualReturnPct: 3,
  annualVolatilityPct: 5,
};

function input(overrides: Partial<MonteCarloInput> = {}): MonteCarloInput {
  return {
    instruments: [equity, bonds],
    correlations: [{ a: 'eq', b: 'bd', coefficient: 0.2 }],
    path: {
      initialInvested: 18_000,
      monthlyPayment: 400,
      loanTermMonths: 60,
      bufferMonths: 3,
      costs: resolveInvestmentCostRates(),
    },
    totalInterest: 4_000,
    iterations: 500,
    seed: 7,
    ...overrides,
  };
}

describe('seeded RNG i normalna raspodela', () => {
  it('isti seed daje isti niz, različit seed drugi niz', () => {
    const a = createSeededRandom(123);
    const b = createSeededRandom(123);
    const c = createSeededRandom(124);
    const seqA = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(seqA);
    expect([c(), c(), c()]).not.toEqual(seqA);
    expect(seqA.every((x) => x >= 0 && x < 1)).toBe(true);
  });

  it('normalni uzorci imaju sredinu ≈ 0 i standardnu devijaciju ≈ 1', () => {
    const normal = createNormalSampler(createSeededRandom(1));
    const xs = Array.from({ length: 20_000 }, () => normal());
    const mean = xs.reduce((s, x) => s + x, 0) / xs.length;
    const sd = Math.sqrt(
      xs.reduce((s, x) => s + (x - mean) ** 2, 0) / xs.length,
    );
    expect(Math.abs(mean)).toBeLessThan(0.03);
    expect(Math.abs(sd - 1)).toBeLessThan(0.03);
  });
});

describe('korelacije (Cholesky)', () => {
  it('L·Lᵀ vraća polaznu matricu', () => {
    const m = [
      [1, 0.5, 0.2],
      [0.5, 1, 0.3],
      [0.2, 0.3, 1],
    ];
    const L = choleskyDecompose(m)!;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const v = L[i].reduce((s, _, k) => s + L[i][k] * L[j][k], 0);
        expect(v).toBeCloseTo(m[i][j], 10);
      }
    }
  });

  it('uzorci z = L·ε imaju traženu korelaciju (ρ = 0.8)', () => {
    const L = choleskyDecompose([
      [1, 0.8],
      [0.8, 1],
    ])!;
    const normal = createNormalSampler(createSeededRandom(99));
    let sxy = 0;
    let sxx = 0;
    let syy = 0;
    for (let i = 0; i < 20_000; i++) {
      const e1 = normal();
      const e2 = normal();
      const x = L[0][0] * e1;
      const y = L[1][0] * e1 + L[1][1] * e2;
      sxy += x * y;
      sxx += x * x;
      syy += y * y;
    }
    expect(sxy / Math.sqrt(sxx * syy)).toBeCloseTo(0.8, 1);
  });

  it('kompletna matrica: correlated; par koji fali: partial_correlation (ρ = 0)', () => {
    expect(
      buildCorrelationModel(
        [equity, bonds],
        [{ a: 'bd', b: 'eq', coefficient: 0.3 }],
      ).mode,
    ).toBe('correlated');
    const partial = buildCorrelationModel(
      [equity, bonds, { ...bonds, id: 'gold' }],
      [{ a: 'eq', b: 'bd', coefficient: 0.3 }],
    );
    expect(partial.mode).toBe('partial_correlation');
    expect(partial.missingPairs).toBe(2);
    expect(partial.matrix[0][2]).toBe(0);
    expect(partial.notes[0]).toContain('Nedostaje 2 od 3');
  });

  it('nekonzistentna matrica (nije pozitivno definitna): fallback na nezavisne prinose', () => {
    const three = [equity, bonds, { ...bonds, id: 'x' }];
    const model = buildCorrelationModel(three, [
      { a: 'eq', b: 'bd', coefficient: 0.9 },
      { a: 'eq', b: 'x', coefficient: 0.9 },
      { a: 'bd', b: 'x', coefficient: -0.9 },
    ]);
    expect(model.mode).toBe('independent');
    expect(model.matrix[0][1]).toBe(0);
  });

  it('bez volatilnosti: deterministički režim', () => {
    const model = buildCorrelationModel(
      [{ ...equity, annualVolatilityPct: 0 }],
      [],
    );
    expect(model.mode).toBe('deterministic');
  });
});

describe('runMonteCarlo', () => {
  it('reproducibilan: isti seed daje identičan rezultat, drugi seed drugačiji', () => {
    const a = runMonteCarlo(input());
    const b = runMonteCarlo(input());
    const c = runMonteCarlo(input({ seed: 8 }));
    expect(b).toEqual(a);
    expect(c.finalPortfolioValue).not.toEqual(a.finalPortfolioValue);
    expect(a.seed).toBe(7);
    expect(a.iterations).toBe(500);
  });

  it('deterministički režim daje istu putanju kao obična simulacija', () => {
    const det = runMonteCarlo(
      input({
        instruments: [
          { ...equity, annualVolatilityPct: 0 },
          { ...bonds, annualVolatilityPct: 0 },
        ],
      }),
    );
    const expectedMonthly = (0.6 * 8 + 0.4 * 3) / 100 / 12;
    const path = runSelfFundingPath({
      ...input().path,
      monthlyReturn: () => expectedMonthly,
      opportunityMonthlyRate: expectedMonthly,
    });
    expect(det.mode).toBe('deterministic');
    expect(det.iterations).toBe(1);
    expect(det.finalPortfolioValue.p50).toBeCloseTo(
      path.finalPortfolioValue,
      2,
    );
    expect(det.finalPortfolioValue.p10).toBe(det.finalPortfolioValue.p90);
    expect(det.successProbabilityPct).toBe(
      path.depletedMonth === null ? 100 : 0,
    );
    expect(det.expectedAnnualReturnPct).toBeCloseTo(6, 6);
  });

  it('percentili su uređeni (p10 ≤ p50 ≤ p90) i verovatnoće se sabiraju na 100%', () => {
    const r = runMonteCarlo(input());
    expect(r.finalPortfolioValue.p10).toBeLessThanOrEqual(
      r.finalPortfolioValue.p50,
    );
    expect(r.finalPortfolioValue.p50).toBeLessThanOrEqual(
      r.finalPortfolioValue.p90,
    );
    expect(r.successProbabilityPct + r.depletionProbabilityPct).toBeCloseTo(
      100,
      6,
    );
  });

  it('pozitivna korelacija povećava volatilnost i raspon ishoda u odnosu na negativnu', () => {
    const pos = runMonteCarlo(
      input({ correlations: [{ a: 'eq', b: 'bd', coefficient: 0.9 }] }),
    );
    const neg = runMonteCarlo(
      input({ correlations: [{ a: 'eq', b: 'bd', coefficient: -0.9 }] }),
    );
    expect(pos.annualVolatilityPct).toBeGreaterThan(neg.annualVolatilityPct);
    // σ_p = sqrt(0.6²·18² + 0.4²·5² + 2·0.6·0.4·ρ·18·5)
    expect(pos.annualVolatilityPct).toBeCloseTo(
      Math.sqrt(0.36 * 324 + 0.16 * 25 + 2 * 0.24 * 0.9 * 90),
      2,
    );
    const spread = (r: typeof pos) =>
      r.finalPortfolioValue.p90 - r.finalPortfolioValue.p10;
    expect(spread(pos)).toBeGreaterThan(spread(neg));
  });

  it('nedovoljan portfolio: iscrpljivanje u većini scenarija, sa prosečnim mesecom', () => {
    const r = runMonteCarlo(
      input({
        path: {
          initialInvested: 2_000,
          monthlyPayment: 400,
          loanTermMonths: 60,
          bufferMonths: 3,
          costs: resolveInvestmentCostRates(),
        },
      }),
    );
    expect(r.successProbabilityPct).toBe(0);
    expect(r.averageDepletionMonth).not.toBeNull();
    expect(r.averageDepletionMonth!).toBeGreaterThanOrEqual(3);
    expect(r.medianDepletionMonth).not.toBeNull();
    expect(r.totalShortfall.p50).toBeGreaterThan(0);
  });

  it('bogat portfolio: 100% uspeha, bez manjka', () => {
    const r = runMonteCarlo(
      input({
        instruments: [{ ...bonds, allocationPct: 100 }],
        correlations: [],
        path: { ...input().path, initialInvested: 40_000 },
      }),
    );
    // jedan instrument (bez parova) je potpuna matrica
    expect(r.mode).toBe('correlated');
    expect(r.successProbabilityPct).toBe(100);
    expect(r.averageDepletionMonth).toBeNull();
    expect(r.totalShortfall.p90).toBe(0);
  });

  it('broj iteracija je ograničen, a prazan portfolio radi deterministički (0% prinosa)', () => {
    expect(
      runMonteCarlo(
        input({
          iterations: 1e9,
          path: { ...input().path, loanTermMonths: 3 },
        }),
      ).iterations,
    ).toBe(MAX_MONTE_CARLO_ITERATIONS);
    const empty = runMonteCarlo(input({ instruments: [], correlations: [] }));
    expect(empty.mode).toBe('deterministic');
    expect(empty.expectedAnnualReturnPct).toBe(0);
    // Fallback na očekivani prinos simulacije kada portfolio nema instrumente.
    expect(
      runMonteCarlo(
        input({
          instruments: [],
          correlations: [],
          fallbackExpectedAnnualReturnPct: 5,
        }),
      ).expectedAnnualReturnPct,
    ).toBeCloseTo(5, 6);
  });
});

describe('percentile', () => {
  it('linearna interpolacija i prazan niz', () => {
    expect(percentile([0, 10, 20, 30, 40], 0.5)).toBe(20);
    expect(percentile([0, 10], 0.1)).toBeCloseTo(1);
    expect(percentile([], 0.5)).toBe(0);
  });
});
