import type { Repository } from 'typeorm';
import type { MarketCorrelation } from 'src/common/entities/market-correlations.entity';
import { UserRole } from 'src/common/entities/user.entity';
import type {
  UserFinancialContext,
  UserFinancialContextService,
} from 'src/common/user-context/user-financial-context.service';
import {
  RunRiskAnalysisHandler,
  type RiskAnalysisInput,
} from './run-risk-analysis.handler';

const breakdown = [
  {
    instrument_id: 'eq',
    ticker: 'EQ',
    name: 'Akcije',
    asset_class: 'EQUITY',
    allocation_pct: 70,
    yield_used: 8,
    standard_deviation: 16,
  },
  {
    instrument_id: 'bd',
    ticker: 'BD',
    name: 'Obveznice',
    asset_class: 'FIXED_INCOME',
    allocation_pct: 30,
    yield_used: 3,
    standard_deviation: 4,
  },
];

const input: RiskAnalysisInput = {
  userId: 'u-1',
  portfolioBreakdown: breakdown,
  expectedAnnualReturnPct: 6.5,
  principal: 20_000,
  monthlyPayment: 470,
  annualRatePct: 6,
  isVariableRate: true,
  loanTermMonths: 48,
  bufferMonths: 3,
  costs: { taxPct: 15, feePct: 0.5 },
  totalInterest: 470 * 48 - 20_000,
  maxDtiAllowed: '0.40',
  iterations: 200,
  seed: 3,
};

const context: UserFinancialContext = {
  userId: 'u-1',
  role: UserRole.INDIVIDUAL,
  income: {
    monthlyNetIncome: 2_500,
    externalMonthlyDebt: 100,
    creditLimitsMonthly: 0,
    source: 'individual',
  },
  savings: null,
  employment: null,
  incomeVerified: false,
  isVatPayer: false,
  profile: null,
};

function setup(
  correlations: Array<Partial<MarketCorrelation>>,
  ctx: UserFinancialContext | null = context,
) {
  const find = jest.fn().mockResolvedValue(correlations);
  const load = jest.fn().mockResolvedValue(ctx);
  const handler = new RunRiskAnalysisHandler(
    { find } as unknown as Repository<MarketCorrelation>,
    { load } as unknown as UserFinancialContextService,
  );
  return { handler, find, load };
}

describe('RunRiskAnalysisHandler', () => {
  it('koristi korelacije instrumenata portfolija i vraća Monte Carlo + stres testove', async () => {
    const { handler, find } = setup([
      {
        instrument_a_id: 'eq',
        instrument_b_id: 'bd',
        correlation_coefficient: 0.3,
      },
    ]);
    const r = await handler.execute(input);

    expect(find).toHaveBeenCalledTimes(1);
    expect(r.monteCarlo.mode).toBe('correlated');
    expect(r.monteCarlo.iterations).toBe(200);
    expect(r.monteCarlo.seed).toBe(3);
    expect(r.monteCarlo.expectedAnnualReturnPct).toBeCloseTo(6.5, 6);
    expect(r.stressTests.scenarios.map((s) => s.key)).toEqual(
      expect.arrayContaining([
        'market_crash_20',
        'rate_shock_2pp',
        'income_drop_30',
      ]),
    );
  });

  it('redosled instrumenata iz baze ne menja rezultat', async () => {
    const { handler } = setup([]);
    const a = await handler.execute(input);
    const b = await handler.execute({
      ...input,
      portfolioBreakdown: [...breakdown].reverse(),
    });
    expect(b.monteCarlo).toEqual(a.monteCarlo);
  });

  it('bez korelacija u bazi: partial_correlation režim (fallback)', async () => {
    const { handler } = setup([]);
    const r = await handler.execute(input);
    expect(r.monteCarlo.mode).toBe('partial_correlation');
    expect(r.monteCarlo.missingCorrelationPairs).toBe(1);
  });

  it('dug za DTI u stres testu = postojeći dug sa profila', async () => {
    const { handler } = setup([]);
    const r = await handler.execute(input);
    const drop = r.stressTests.scenarios.find(
      (s) => s.key === 'income_drop_30',
    );
    expect(drop?.incomeImpact?.dtiAfterShockPct).toBeCloseTo(
      ((100 + 470) / 1_750) * 100,
      2,
    );
  });

  it('jedan instrument: bez upita za korelacije; bez korisnika nema DTI provere', async () => {
    const { handler, find, load } = setup([], null);
    const r = await handler.execute({
      ...input,
      userId: undefined,
      portfolioBreakdown: [breakdown[0]],
    });
    expect(find).not.toHaveBeenCalled();
    expect(load).not.toHaveBeenCalled();
    expect(
      r.stressTests.scenarios.find((s) => s.key === 'income_drop_30')
        ?.incomeImpact,
    ).toBeNull();
  });
});
