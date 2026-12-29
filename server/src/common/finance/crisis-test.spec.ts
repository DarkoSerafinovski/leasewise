import { ProductType } from 'src/common/entities/financial-product.entity';
import { getPortfolioReturns, HISTORICAL_CRISES } from './crisis-history';
import {
  buildCrisisTest,
  type CrisisScenario,
  type CrisisTestInput,
} from './crisis-test';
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

const stocks = [{ asset_class: 'EQUITY', allocation_pct: 100 }];

const build = (
  overrides: Partial<CrisisTestInput> = {},
  planOverrides: Partial<FinancingPlan> = {},
) =>
  buildCrisisTest({
    plan: { ...plan, ...planOverrides },
    expectedReturnPct: 7,
    allocations: stocks,
    isVariable: false,
    income: {
      monthlyNetIncome: 3_000,
      externalMonthlyDebt: 0,
      creditLimitsMonthly: 0,
      source: 'individual',
    },
    maxDtiAllowed: 0.5,
    savings: null,
    ...overrides,
  });

const pick = (
  scenarios: CrisisScenario[],
  key: CrisisScenario['key'],
): CrisisScenario => {
  const found = scenarios.find((s) => s.key === key);
  if (!found) throw new Error(key);
  return found;
};

describe('istorija kriza', () => {
  it('svaka klasa ima podatak za svaki mesec, osim keša i kripta', () => {
    for (const { months, returnsPct } of HISTORICAL_CRISES) {
      for (const key of ['equity', 'bonds', 'gold', 'commodity'] as const) {
        expect(returnsPct[key]).toHaveLength(months);
      }
      expect(returnsPct.crypto.length).toBeLessThanOrEqual(months);
    }
  });

  it('razlikuje zlato od ostalih roba i meri učešćem u portfoliju', () => {
    const [crisis] = HISTORICAL_CRISES;
    const [gold] = getPortfolioReturns(crisis, [
      {
        asset_class: 'COMMODITY',
        name: 'iShares Physical Gold',
        allocation_pct: 100,
      },
    ]);
    const [half] = getPortfolioReturns(crisis, [
      { asset_class: 'EQUITY', allocation_pct: 50 },
      { asset_class: 'CASH', allocation_pct: 50 },
    ]);
    expect(gold).toBeCloseTo(-0.032, 6);
    expect(half).toBeCloseTo(-0.0265, 6);
    expect(getPortfolioReturns(crisis, [])).toEqual([]);
  });
});

describe('buildCrisisTest', () => {
  it.each([
    ['financed', ProductType.CASH_LOAN],
    ['self_funding', ProductType.CASH_LOAN],
    ['financed', ProductType.OPERATING_LEASE],
    ['self_funding', ProductType.OPERATING_LEASE],
  ] as const)(
    'bez krize daje isti ishod kao obračun plana (%s, %s)',
    (scenario, productType) => {
      const test = build({}, { scenario, productType });
      const { advantageVsCash } = evaluatePlan(
        { ...plan, scenario, productType },
        7,
      );
      // Rate se u poslednjim mesecima ne ulažu ni u jednom obračunu.
      expect(
        Math.abs(test.expectedAdvantageVsCash - advantageVsCash),
      ).toBeLessThan(1);
    },
  );

  it('pad i oporavak akcija odgovaraju stvarnim cenama', () => {
    const { scenarios } = build();
    const crisis = pick(scenarios, 'crisis_2008');
    expect(crisis.dropPct).toBeCloseTo(43.8, 0);
    expect(crisis.lowestMonth).toBe(16);
    expect(pick(scenarios, 'crisis_2020').dropPct).toBeCloseTo(19.4, 0);
    expect(pick(scenarios, 'combined')).toMatchObject({
      dropPct: 15,
      lowestMonth: 12,
    });
  });

  it('kriza pogoršava ishod, a novac po mesecima ide do kraja roka', () => {
    for (const scenario of ['financed', 'self_funding'] as const) {
      const test = build({}, { scenario });
      const crisis = pick(test.scenarios, 'crisis_2008');
      expect(crisis.advantageVsCash).toBeLessThan(test.expectedAdvantageVsCash);
      expect(crisis.moneyByMonth).toHaveLength(61);
      expect(test.expectedMoneyByMonth).toHaveLength(61);
    }
  });

  it('kamata raste samo kod promenljive', () => {
    const fixed = pick(build().scenarios, 'combined');
    const variable = pick(build({ isVariable: true }).scenarios, 'combined');
    expect(variable.monthlyPayment).toBeGreaterThan(fixed.monthlyPayment);
    expect(fixed.label).not.toContain('kamata');
  });

  it('meseci bez prihoda zavise od ušteđevine i ostalih rata', () => {
    // Ostaje samo 2.000 posle učešća i obrade.
    const poor = pick(build({ savings: 8_240 }).scenarios, 'crisis_2008');
    expect(poor.monthsCovered).toBeLessThan(3);
    expect(poor.status).toBe('bad');

    const rich = pick(build({ savings: 80_000 }).scenarios, 'crisis_2008');
    expect(rich.monthsCovered).toBeGreaterThan(40);
    expect(rich.coversAll).toBe(true);
    expect(rich.status).toBe('ok');

    const withDebt = pick(
      build({
        income: {
          monthlyNetIncome: 3_000,
          externalMonthlyDebt: 500,
          creditLimitsMonthly: 0,
          source: 'individual',
        },
      }).scenarios,
      'crisis_2008',
    );
    expect(withDebt.monthsCovered).toBeLessThan(
      pick(build().scenarios, 'crisis_2008').monthsCovered,
    );
  });

  it('ušteđevina ne menja ishod prema kešu, samo raspoloživ novac', () => {
    const a = build();
    const b = build({ savings: 10_000 });
    expect(b.expectedAdvantageVsCash).toBe(a.expectedAdvantageVsCash);
    expect(b.usesSavings).toBe(true);
    expect(a.usesSavings).toBe(false);
    expect(b.expectedMoneyByMonth[0]).toBeLessThan(a.expectedMoneyByMonth[0]);
  });

  it('self-funding u krizi traži doplatu iz plate', () => {
    const crisis = pick(
      build({}, { scenario: 'self_funding' }).scenarios,
      'crisis_2008',
    );
    expect(crisis.depletedMonth).not.toBeNull();
    expect(crisis.paidFromPocket).toBeGreaterThan(0);
    expect(crisis.status).not.toBe('ok');
  });

  it('doplate iz džepa se ne računaju kao novac korisnika', () => {
    const crisis = pick(
      build({}, { scenario: 'self_funding' }).scenarios,
      'crisis_2008',
    );
    const depleted = crisis.depletedMonth as number;
    expect(crisis.moneyByMonth[depleted - 1]).toBeGreaterThan(0);
    expect(crisis.moneyByMonth.slice(depleted).every((m) => m === 0)).toBe(
      true,
    );

    const poor = pick(
      build({ savings: 7_240 }, { scenario: 'self_funding' }).scenarios,
      'crisis_2008',
    );
    // Posle učešća i obrade ostaje 1.000, dovoljno za dve rate.
    expect(poor.depletedMonth).toBe(2);
    expect(poor.moneyByMonth[1]).toBeGreaterThan(poor.monthlyPayment);
    expect(poor.moneyByMonth.slice(2).every((m) => m === 0)).toBe(true);
  });

  it('bez novca posle učešća rate se plaćaju od prvog meseca', () => {
    const crisis = pick(
      build({ savings: 5_000 }, { scenario: 'self_funding' }).scenarios,
      'crisis_2020',
    );
    expect(crisis.moneyAtLowest).toBe(0);
    expect(crisis.depletedMonth).toBe(0);
    expect(crisis.paidFromPocket).toBeCloseTo(crisis.monthlyPayment * 60, 0);
  });

  it('ako ni ceo prihod ne pokriva rate, plan ne izdržava', () => {
    const crisis = pick(
      build({
        savings: 80_000,
        income: {
          monthlyNetIncome: 300,
          externalMonthlyDebt: 0,
          creditLimitsMonthly: 0,
          source: 'individual',
        },
      }).scenarios,
      'crisis_2020',
    );
    expect(crisis.status).toBe('bad');
  });

  it('portfolio bez pada nema dno', () => {
    const { scenarios } = build({
      allocations: [{ asset_class: 'CASH', allocation_pct: 100 }],
    });
    expect(pick(scenarios, 'crisis_2008')).toMatchObject({
      dropPct: 0,
      lowestMonth: 0,
      recoveredMonth: null,
    });
  });
});
