import {
  InvestmentAccount,
  netFutureValue,
  netFutureValueOfMonthlySeries,
  resolveInvestmentCostRates,
} from './investment-account';
import { futureValueOfMonthlySeries } from './loan-math';
import { runSelfFundingPath } from './self-funding-path';
import type { InvestmentTimelinePoint } from './investment-account';

const NO_COSTS = { taxPct: 0, feePct: 0 };
const TAX_ONLY = { taxPct: 15, feePct: 0 };
const FEE_ONLY = { taxPct: 0, feePct: 1 };

describe('InvestmentAccount', () => {
  it('porez se plaća samo na zaradu, a ne na uložen novac', () => {
    const account = new InvestmentAccount(10_000, TAX_ONLY);
    account.grow(0.1);
    expect(account.liquidate()).toBeCloseTo(10_850);
    expect(account.taxPaid).toBeCloseTo(150);
  });

  it('delimična prodaja: oporezuje se srazmeran deo zarade', () => {
    const account = new InvestmentAccount(10_000, TAX_ONLY);
    account.grow(0.25); // 12.500, petina svake prodaje je zarada
    expect(account.withdraw(970)).toBe(970);
    expect(account.taxPaid).toBeCloseTo(30);
    expect(account.value).toBeCloseTo(11_500);
    account.liquidate();
    expect(account.taxPaid).toBeCloseTo(2_500 * 0.15);
  });

  it('provizija se plaća na kupovinu i na prodaju', () => {
    const account = new InvestmentAccount(10_000, FEE_ONLY);
    expect(account.value).toBeCloseTo(9_900);
    expect(account.liquidate()).toBeCloseTo(9_801);
    expect(account.feesPaid).toBeCloseTo(199);
  });

  it('gubitak se ne oporezuje i umanjuje kasniju zaradu', () => {
    const account = new InvestmentAccount(10_000, TAX_ONLY);
    account.grow(-0.2);
    account.withdraw(4_000); // ostvaren gubitak 1.000
    expect(account.taxPaid).toBe(0);
    account.grow(1); // 8.000, nabavna 5.000: zarada 3.000
    account.liquidate();
    expect(account.taxPaid).toBeCloseTo(2_000 * 0.15);
  });

  it('kada gubitak pokriva samo deo zarade, dobija se tačno traženi iznos', () => {
    const account = new InvestmentAccount(10_000, { taxPct: 15, feePct: 1 });
    account.grow(-0.1);
    account.withdraw(2_000);
    account.grow(0.8);
    const before = { value: account.value, tax: account.taxPaid };
    const fees = account.feesPaid;
    expect(account.withdraw(5_000)).toBe(5_000);
    expect(account.taxPaid).toBeGreaterThan(before.tax);
    expect(before.value - account.value).toBeCloseTo(
      5_000 + (account.taxPaid - before.tax) + (account.feesPaid - fees),
    );
  });

  it('nema dovoljno: prodaje se sve i vraća stvarno dobijen iznos', () => {
    const account = new InvestmentAccount(1_000, TAX_ONLY);
    account.grow(0.1);
    expect(account.withdraw(5_000)).toBeCloseTo(1_085);
    expect(account.value).toBe(0);
    expect(account.withdraw(100)).toBe(0);
  });

  it('prinos ispod -100% ne daje negativnu vrednost', () => {
    const account = new InvestmentAccount(1_000, TAX_ONLY);
    account.grow(-1.5);
    expect(account.value).toBe(0);
    expect(account.liquidate()).toBe(0);
  });

  it('bez uloga nema troškova', () => {
    const account = new InvestmentAccount(0, resolveInvestmentCostRates());
    account.grow(0.1);
    expect(account.liquidate()).toBe(0);
    expect(account.feesPaid).toBe(0);
  });
});

describe('netFutureValue', () => {
  it('bez troškova je isto što i složena kamata', () => {
    expect(netFutureValue(1_000, 0.01, 12, NO_COSTS)).toBeCloseTo(
      1_000 * Math.pow(1.01, 12),
    );
    expect(netFutureValueOfMonthlySeries(200, 0.01, 36, NO_COSTS)).toBeCloseTo(
      futureValueOfMonthlySeries(200, 0.01, 36),
    );
  });

  it('novac se ne ulaže kada prinos ne pokriva proviziju', () => {
    expect(netFutureValue(1_000, 0.001, 1, FEE_ONLY)).toBe(1_000);
    expect(netFutureValue(1_000, -0.01, 12, NO_COSTS)).toBe(1_000);
  });
});

describe('runSelfFundingPath: porez, provizija i stanje po mesecima', () => {
  const run = (
    costs: { taxPct: number; feePct: number },
    onMonth?: (point: InvestmentTimelinePoint) => void,
  ) =>
    runSelfFundingPath({
      initialInvested: 11_600,
      monthlyPayment: 234,
      loanTermMonths: 60,
      bufferMonths: 2,
      costs,
      monthlyReturn: () => 0.1 / 12,
      opportunityMonthlyRate: 0.1 / 12,
      onMonth,
    });

  it('novac se slaže: uloženo + zarada = rate iz portfolija + ostatak', () => {
    const r = run({ taxPct: 15, feePct: 0.5 });
    expect(r.depletedMonth).toBeNull();
    expect(11_600 + r.portfolioEarnings).toBeCloseTo(
      234 * 58 + r.finalPortfolioValue,
    );
    expect(r.portfolioEarnings).toBeCloseTo(r.grossEarnings - r.tax - r.fees);
  });

  it('porez i provizija smanjuju ishod, svaki za sebe i zajedno', () => {
    const none = run(NO_COSTS).finalPortfolioValue;
    const tax = run(TAX_ONLY).finalPortfolioValue;
    const both = run({ taxPct: 15, feePct: 0.5 }).finalPortfolioValue;
    expect(tax).toBeLessThan(none);
    expect(both).toBeLessThan(tax);
  });

  it('stanje po mesecima: početak, svaki mesec i prazna rezerva na kraju', () => {
    const points: InvestmentTimelinePoint[] = [];
    run({ taxPct: 15, feePct: 0.5 }, (point) => points.push(point));
    expect(points).toHaveLength(61);
    expect(points[0].portfolioValue).toBeCloseTo(11_600 * 0.995);
    expect(points[0].cashReserve).toBe(468);
    expect(points[1].cashReserve).toBe(234);
    expect(points[2].cashReserve).toBe(468);
    expect(points[60].cashReserve).toBeCloseTo(0);
    expect(points[60].installmentsPaid).toBe(234 * 60);
    for (let i = 1; i < points.length; i++) {
      expect(points[i].taxAndFees).toBeGreaterThanOrEqual(
        points[i - 1].taxAndFees,
      );
    }
  });
});
