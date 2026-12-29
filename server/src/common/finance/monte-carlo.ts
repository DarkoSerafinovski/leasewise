import {
  runSelfFundingPath,
  type SelfFundingPathInput,
} from './self-funding-path';

/**
 * Monte Carlo simulacija self-fundinga (Korak 2B).
 *
 * Model:
 * - Mesečni prinos instrumenta i: r_i = μ_i/12 + σ_i/√12 · z_i, gde je μ prosečan
 *   prinos (`expected-return.ts`, isti kao deterministička simulacija), a σ godišnja
 *   standardna devijacija (`instrument_yields.standard_deviation`).
 * - z = L · ε, gde je ε vektor nezavisnih N(0,1), a L Cholesky faktor
 *   korelacione matrice iz `market_correlations`.
 * - Portfolio se mesečno rebalansira na ciljne alokacije.
 *
 * Režimi (fallback):
 * - `correlated`: sve korelacije postoje, matrica je pozitivno definitna.
 * - `partial_correlation`: parovi koji fale tretiraju se kao nekorelisani (0).
 * - `independent`: matrica nije pozitivno definitna, pa se koriste nezavisni prinosi.
 * - `deterministic`: nijedan instrument nema volatilnost, pa se računa jedna
 *   putanja sa očekivanim prinosom, identična običnoj simulaciji.
 */

export const DEFAULT_MONTE_CARLO_ITERATIONS = 1_000;
export const MAX_MONTE_CARLO_ITERATIONS = 10_000;
/** Podrazumevani seed: isti ulazi daju iste rezultate (stabilan prikaz u UI-ju i PDF-u). */
export const DEFAULT_MONTE_CARLO_SEED = 42;

export type MonteCarloMode =
  | 'correlated'
  | 'partial_correlation'
  | 'independent'
  | 'deterministic';

export interface InstrumentRiskInput {
  id: string;
  /** Alokacija u % (normalizuje se na zbir alokacija). */
  allocationPct: number;
  expectedAnnualReturnPct: number;
  annualVolatilityPct: number;
}

export interface CorrelationInput {
  a: string;
  b: string;
  coefficient: number;
}

/** Determinističan generator (mulberry32): isti seed daje isti niz. */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standardna normalna raspodela (Box–Muller) nad zadatim uniformnim generatorom. */
export function createNormalSampler(random: () => number): () => number {
  let spare: number | null = null;
  return () => {
    if (spare !== null) {
      const s = spare;
      spare = null;
      return s;
    }
    let u = 0;
    while (u <= Number.EPSILON) u = random();
    const v = random();
    const mag = Math.sqrt(-2 * Math.log(u));
    spare = mag * Math.sin(2 * Math.PI * v);
    return mag * Math.cos(2 * Math.PI * v);
  };
}

/** Donjetrougaoni Cholesky faktor; null ako matrica nije pozitivno definitna. */
export function choleskyDecompose(matrix: number[][]): number[][] | null {
  const n = matrix.length;
  const L = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = matrix[i][j];
      for (let k = 0; k < j; k++) sum -= L[i][k] * L[j][k];
      if (i === j) {
        if (sum <= 1e-10) return null;
        L[i][i] = Math.sqrt(sum);
      } else {
        L[i][j] = sum / L[j][j];
      }
    }
  }
  return L;
}

export interface CorrelationModel {
  mode: MonteCarloMode;
  /** Korelaciona matrica koja se stvarno koristi (posle fallback-a). */
  matrix: number[][];
  cholesky: number[][];
  missingPairs: number;
  notes: string[];
}

/** Gradi korelacionu matricu za instrumente portfolija, uz fallback režime. */
export function buildCorrelationModel(
  instruments: InstrumentRiskInput[],
  correlations: CorrelationInput[],
): CorrelationModel {
  const n = instruments.length;
  const identity = (): number[][] =>
    Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j): number => (i === j ? 1 : 0)),
    );
  const notes: string[] = [];

  if (n === 0 || instruments.every((i) => !(i.annualVolatilityPct > 0))) {
    if (n > 0) {
      notes.push(
        'Instrumenti nemaju podatak o volatilnosti, pa je urađen deterministički obračun (jedna putanja).',
      );
    }
    const m = identity();
    return {
      mode: 'deterministic',
      matrix: m,
      cholesky: m,
      missingPairs: 0,
      notes,
    };
  }

  const index = new Map(instruments.map((ins, i) => [ins.id, i]));
  const matrix = identity();
  const known = new Set<string>();
  for (const c of correlations) {
    const i = index.get(c.a);
    const j = index.get(c.b);
    if (i === undefined || j === undefined || i === j) continue;
    const key = i < j ? `${i}:${j}` : `${j}:${i}`;
    if (known.has(key)) continue; // prvi zapis za par ima prednost
    const rho = Math.min(Math.max(Number(c.coefficient), -1), 1);
    if (!Number.isFinite(rho)) continue;
    matrix[i][j] = rho;
    matrix[j][i] = rho;
    known.add(key);
  }

  const totalPairs = (n * (n - 1)) / 2;
  const missingPairs = totalPairs - known.size;
  if (missingPairs > 0) {
    notes.push(
      `Nedostaje ${missingPairs} od ${totalPairs} korelacija između instrumenata, pa su ti parovi tretirani kao nekorelisani.`,
    );
  }

  const cholesky = choleskyDecompose(matrix);
  if (!cholesky) {
    notes.push(
      'Korelaciona matrica nije konzistentna (nije pozitivno definitna), pa su prinosi instrumenata simulirani kao nezavisni.',
    );
    const m = identity();
    return { mode: 'independent', matrix: m, cholesky: m, missingPairs, notes };
  }

  return {
    mode: missingPairs > 0 ? 'partial_correlation' : 'correlated',
    matrix,
    cholesky,
    missingPairs,
    notes,
  };
}

/** Percentil (0–1) sa linearnom interpolacijom nad sortiranim nizom. */
export function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * Math.min(Math.max(p, 0), 1);
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

export interface Distribution {
  p10: number;
  p50: number;
  p90: number;
  mean: number;
}

function distribution(values: number[]): Distribution {
  const sorted = [...values].sort((a, b) => a - b);
  const round = (x: number) => Math.round(x * 100) / 100;
  return {
    p10: round(percentile(sorted, 0.1)),
    p50: round(percentile(sorted, 0.5)),
    p90: round(percentile(sorted, 0.9)),
    mean: round(values.reduce((s, v) => s + v, 0) / (values.length || 1)),
  };
}

export interface MonteCarloInput {
  instruments: InstrumentRiskInput[];
  correlations: CorrelationInput[];
  path: Omit<
    SelfFundingPathInput,
    'monthlyReturn' | 'opportunityMonthlyRate' | 'onMonth'
  >;
  /** Ukupna kamata kredita (za neto korist po putanji, kao u simulaciji). */
  totalInterest: number;
  iterations?: number;
  seed?: number;
  /**
   * Očekivani godišnji prinos portfolija (%) kada nema instrumenata sa
   * alokacijom; isti broj koristi deterministička simulacija.
   */
  fallbackExpectedAnnualReturnPct?: number;
}

export interface MonteCarloSummary {
  mode: MonteCarloMode;
  iterations: number;
  seed: number;
  horizonMonths: number;
  expectedAnnualReturnPct: number;
  annualVolatilityPct: number;
  /** % putanja u kojima portfolio pokriva sve rate (bez doplate iz džepa). */
  successProbabilityPct: number;
  depletionProbabilityPct: number;
  /** Prosečan mesec iscrpljivanja portfolija, među putanjama u kojima se iscrpi. */
  averageDepletionMonth: number | null;
  medianDepletionMonth: number | null;
  finalPortfolioValue: Distribution;
  /** Doplata iz džepa: p90 je nepovoljan ishod. */
  totalShortfall: Distribution;
  netBenefit: Distribution;
  missingCorrelationPairs: number;
  notes: string[];
}

/**
 * Godišnja volatilnost portfolija u %: sqrt(wᵀ Σ w), Σ_ij = ρ_ij σ_i σ_j.
 * `matrix` je korelaciona matrica istim redom kao `instruments`.
 */
export function portfolioVolatilityPct(
  instruments: InstrumentRiskInput[],
  matrix: number[][],
): number {
  const total = instruments.reduce((s, i) => s + i.allocationPct, 0);
  if (!(total > 0)) return 0;
  let variance = 0;
  instruments.forEach((a, i) =>
    instruments.forEach((b, j) => {
      variance +=
        (a.allocationPct / total) *
        (b.allocationPct / total) *
        matrix[i][j] *
        a.annualVolatilityPct *
        b.annualVolatilityPct;
    }),
  );
  return Math.sqrt(Math.max(variance, 0));
}

/** Slučajni mesečni prinosi portfolija; isti ulazi i seed daju isti niz. */
export function createReturnSampler(
  input: Omit<MonteCarloInput, 'path' | 'totalInterest'>,
) {
  const instruments = input.instruments.filter((i) => i.allocationPct > 0);
  const totalAllocation = instruments.reduce((s, i) => s + i.allocationPct, 0);
  const weights = instruments.map((i) =>
    totalAllocation > 0 ? i.allocationPct / totalAllocation : 0,
  );
  const mu = instruments.map(
    (i) => (i.expectedAnnualReturnPct || 0) / 100 / 12,
  );
  const sigma = instruments.map(
    (i) => Math.max(i.annualVolatilityPct || 0, 0) / 100 / Math.sqrt(12),
  );

  const model = buildCorrelationModel(instruments, input.correlations);
  const expectedMonthly =
    instruments.length > 0
      ? weights.reduce((s, w, i) => s + w * mu[i], 0)
      : (input.fallbackExpectedAnnualReturnPct ?? 0) / 100 / 12;

  const seed = input.seed ?? DEFAULT_MONTE_CARLO_SEED;
  const iterations =
    model.mode === 'deterministic'
      ? 1
      : Math.min(
          Math.max(
            Math.floor(input.iterations ?? DEFAULT_MONTE_CARLO_ITERATIONS),
            1,
          ),
          MAX_MONTE_CARLO_ITERATIONS,
        );
  const normal = createNormalSampler(createSeededRandom(seed));
  const n = instruments.length;
  const L = model.cholesky;

  const monthlyPortfolioReturn = (): number => {
    if (model.mode === 'deterministic') return expectedMonthly;
    const eps = Array.from({ length: n }, () => normal());
    let r = 0;
    for (let i = 0; i < n; i++) {
      let z = 0;
      for (let k = 0; k <= i; k++) z += L[i][k] * eps[k];
      r += weights[i] * (mu[i] + sigma[i] * z);
    }
    return r;
  };

  return {
    instruments,
    model,
    expectedMonthly,
    seed,
    iterations,
    next: monthlyPortfolioReturn,
  };
}

export function runMonteCarlo(input: MonteCarloInput): MonteCarloSummary {
  const sampler = createReturnSampler(input);
  const { instruments, model, expectedMonthly, seed, iterations } = sampler;

  const finals: number[] = [];
  const shortfalls: number[] = [];
  const benefits: number[] = [];
  const depletionMonths: number[] = [];

  for (let it = 0; it < iterations; it++) {
    const result = runSelfFundingPath({
      ...input.path,
      monthlyReturn: sampler.next,
      opportunityMonthlyRate: expectedMonthly,
    });
    finals.push(result.finalPortfolioValue);
    shortfalls.push(result.totalShortfall);
    benefits.push(
      result.portfolioEarnings -
        input.totalInterest -
        result.shortfallOpportunityCost,
    );
    if (result.depletedMonth !== null)
      depletionMonths.push(result.depletedMonth);
  }

  const sortedDepletion = [...depletionMonths].sort((a, b) => a - b);
  const round2 = (x: number) => Math.round(x * 100) / 100;

  return {
    mode: model.mode,
    iterations,
    seed,
    horizonMonths: input.path.loanTermMonths,
    expectedAnnualReturnPct: round2(expectedMonthly * 12 * 100),
    annualVolatilityPct: round2(
      portfolioVolatilityPct(instruments, model.matrix),
    ),
    successProbabilityPct: round2(
      ((iterations - depletionMonths.length) / iterations) * 100,
    ),
    depletionProbabilityPct: round2(
      (depletionMonths.length / iterations) * 100,
    ),
    averageDepletionMonth:
      depletionMonths.length > 0
        ? round2(
            depletionMonths.reduce((s, m) => s + m, 0) / depletionMonths.length,
          )
        : null,
    medianDepletionMonth:
      sortedDepletion.length > 0 ? percentile(sortedDepletion, 0.5) : null,
    finalPortfolioValue: distribution(finals),
    totalShortfall: distribution(shortfalls),
    netBenefit: distribution(benefits),
    missingCorrelationPairs: model.missingPairs,
    notes: model.notes,
  };
}
