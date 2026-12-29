import {
  buildEarlyRepayment,
  type EarlyRepaymentInput,
} from './early-repayment';
import { resolveInvestmentCostRates } from './investment-account';
import { calculateAnnuityPayment } from './loan-math';

const build = (changes: Partial<EarlyRepaymentInput> = {}) => {
  const base = { principal: 30_000, annualRatePct: 6, months: 60, ...changes };
  const result = buildEarlyRepayment({
    monthlyPayment: calculateAnnuityPayment(
      base.principal,
      base.annualRatePct,
      base.months,
    ),
    processingFee: base.principal * 0.01,
    isRental: false,
    isVariable: false,
    isMortgage: false,
    isCompany: false,
    monthlyReturnRate: 0.05 / 12,
    costs: resolveInvestmentCostRates(0),
    ...base,
  });
  if (!result) throw new Error('Očekivan je obračun.');
  return result;
};

const FREE_EUR = 1_200_000 / 117.2;

describe('buildEarlyRepayment', () => {
  it('fizičko lice plaća najviše 1%, samo na deo preko praga', () => {
    const point = build().points[12];
    expect(point.fee).toBeCloseTo((point.remainingDebt - FREE_EUR) * 0.01, 2);
    expect(point.feeRefund).toBeCloseTo((300 * 48) / 60, 2);
    expect(point.saving).toBeCloseTo(
      point.interestLeft - point.fee + point.feeRefund,
      1,
    );
    expect(point.payNow).toBeCloseTo(
      point.remainingDebt + point.fee - point.feeRefund,
      1,
    );
  });

  it('godinu dana pre kraja granica pada na 0,5%', () => {
    const { points } = build({ principal: 100_000 });
    const rate = (month: number) =>
      points[month].fee / (points[month].remainingDebt - FREE_EUR);
    expect(rate(47)).toBeCloseTo(0.01, 4);
    expect(rate(48)).toBeCloseTo(0.005, 4);
  });

  it('nema naknade ispod praga ni uz promenljivu kamatu, osim kod stambenog', () => {
    expect(build({ principal: 10_000 }).points[1].fee).toBe(0);
    expect(build({ isVariable: true }).points[12].fee).toBe(0);
    expect(
      build({ isVariable: true, isMortgage: true }).points[12].fee,
    ).toBeGreaterThan(0);
  });

  it('firma plaća 3%, bez praga i bez povraćaja obrade', () => {
    const { points, freeAmount } = build({ isCompany: true });
    expect(points[12].fee).toBeCloseTo(points[12].remainingDebt * 0.03, 1);
    expect(points[12].feeRefund).toBe(0);
    expect(freeAmount).toBeNull();
    // Pri kraju je preostala kamata manja od 3% duga.
    expect(points[58].fee).toBe(points[58].interestLeft);
    expect(points[58].saving).toBe(0);
  });

  it('ušteda opada iz meseca u mesec, a na kraju je nema', () => {
    const { points } = build();
    expect(points).toHaveLength(61);
    expect(points[60]).toMatchObject({ remainingDebt: 0, saving: 0 });
    for (const month of [1, 12, 30, 59]) {
      expect(points[month].saving).toBeLessThan(points[month - 1].saving);
    }
  });

  it('otplata pobeđuje ulaganje samo kada je kamata veća od prinosa', () => {
    const none = { taxPct: 0, feePct: 0 };
    const at = (returnPct: number) =>
      build({
        processingFee: 0,
        isVariable: true,
        costs: none,
        monthlyReturnRate: returnPct / 1200,
      }).advantageVsInvesting;
    expect(at(3)).toBeGreaterThan(0);
    expect(Math.abs(at(6))).toBeLessThan(1);
    expect(at(9)).toBeLessThan(0);
  });

  it('refinansiranje: na granici nema uštede, a ispod nje je ima', () => {
    const { refinancing, points, exampleMonth } = build();
    const limit = refinancing.breakEvenRatePct ?? 0;
    expect(limit).toBeGreaterThan(5);
    expect(limit).toBeLessThan(6);
    const debt = points[exampleMonth].remainingDebt;
    const payment = calculateAnnuityPayment(30_000, 6, 60);
    const saving =
      (payment - calculateAnnuityPayment(debt, limit, 48)) * 48 -
      points[exampleMonth].fee +
      points[exampleMonth].feeRefund -
      refinancing.newLoanFee;
    expect(saving).toBeGreaterThanOrEqual(-0.01);
    expect(saving).toBeLessThan(10);
    expect(refinancing.variants.map((v) => v.annualRatePct)).toEqual([5, 4, 3]);
    expect(refinancing.variants[1].saving).toBeGreaterThan(
      refinancing.variants[0].saving,
    );
  });

  it('bez kamate se refinansiranje firmi ne isplati, a primer je na polovini roka', () => {
    const result = build({ annualRatePct: 0, months: 12, isCompany: true });
    expect(result.exampleMonth).toBe(6);
    expect(result.refinancing).toMatchObject({
      breakEvenRatePct: null,
      variants: [],
    });
  });

  it('nema ga kod zakupa i kada nema duga', () => {
    expect(() => build({ isRental: true })).toThrow();
    expect(() => build({ principal: 0 })).toThrow();
  });
});
