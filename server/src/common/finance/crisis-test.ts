import {
  getPortfolioReturns,
  HISTORICAL_CRISES,
  type CrisisAllocation,
} from './crisis-history';
import { getPlanFigures, type FinancingPlan } from './financing-plan';
import {
  InvestmentAccount,
  netFutureValue,
  type InvestmentTimelinePoint,
} from './investment-account';
import { calculateProductInstallment } from './product-installment';
import { runSelfFundingPath } from './self-funding-path';
import { assessCreditCapacity, type IncomeAndDebt } from './suitability';

/**
 * „Ako dođe kriza“: šta bi kriza koja počne odmah posle kupovine uradila planu,
 * i sa ratama iz plate i sa self-fundingom. Dva pitanja: kakav je ishod prema
 * kešu, i koliko dugo korisnik može da plaća sve rate ako na dnu krize ostane
 * bez prihoda. Posle krize ulaganje donosi očekivani prinos.
 */
export type CrisisStatus = 'ok' | 'caution' | 'bad';

export interface CrisisScenario {
  key: 'crisis_2008' | 'crisis_2020' | 'combined';
  label: string;
  /** Najveći pad vrednosti ulaganja, u %, i mesec u kom je na dnu. */
  dropPct: number;
  lowestMonth: number;
  /** Prvi mesec posle dna u kom je ulaganje opet na početnoj vrednosti. */
  recoveredMonth: number | null;
  monthlyPayment: number;
  /** Novac do kog se tada može doći, posle poreza i provizije. */
  moneyAtLowest: number;
  /** Koliko meseci taj novac plaća ratu i ostale obaveze, bez prihoda. */
  monthsCovered: number;
  /** Novac je dovoljan za sve preostale rate. */
  coversAll: boolean;
  /** Samo self-funding: od kog meseca rate plaća korisnik i koliko ukupno. */
  depletedMonth: number | null;
  paidFromPocket: number;
  advantageVsCash: number;
  status: CrisisStatus;
  moneyByMonth: number[];
}

export interface CrisisTest {
  /** `false`: ušteđevina nije uneta, pa se računa samo novac iz plana. */
  usesSavings: boolean;
  /** Novac mesečno za ostale rate i kartice sa profila. */
  otherObligations: number;
  isRateFixed: boolean;
  /** Bez krize, uz očekivani prinos. */
  expectedAdvantageVsCash: number;
  expectedMoneyByMonth: number[];
  scenarios: CrisisScenario[];
}

export interface CrisisTestInput {
  plan: FinancingPlan;
  expectedReturnPct: number;
  allocations: CrisisAllocation[];
  isVariable: boolean;
  income: IncomeAndDebt;
  maxDtiAllowed: number | string;
  savings: number | null;
}

/** Zajednički udarac iz zahteva: berza i kamata istovremeno. */
export const COMBINED_DROP_PCT = 15;
export const COMBINED_RATE_RISE_PP = 2;

/** Meseci pokrivenih obaveza, isti pragovi kao za ocene A i B u `readiness`. */
const SAFE_MONTHS = 6;
const MIN_MONTHS = 3;

const round = (value: number) => Math.round(value * 100) / 100;
const roundAll = (values: number[]) => values.map((value) => Math.round(value));

type MonthlyReturn = (month: number) => number;

interface PlanRun {
  advantageVsCash: number;
  depletedMonth: number | null;
  paidFromPocket: number;
  moneyByMonth: number[];
}

/**
 * Plan sa prinosom koji se menja po mesecima. Uz stalan očekivani prinos daje
 * isto što i `evaluatePlan` (proveravaju testovi).
 */
function runPlan(
  plan: FinancingPlan,
  monthlyPayment: number,
  returnAt: MonthlyReturn,
  expectedRate: number,
  invested: number,
): PlanRun {
  const { principal, processingFee, returnedValue } = getPlanFigures(plan);
  const { months, costs } = plan;
  const moneyByMonth: number[] = [];

  if (plan.scenario === 'self_funding') {
    const reserve = monthlyPayment * Math.min(plan.bufferMonths, months);
    // Kada novca nema ni za rezervu, razlika nedostaje od početka.
    const missing = Math.max(reserve - invested, 0);
    const path = runSelfFundingPath({
      initialInvested: Math.max(invested - reserve, 0),
      monthlyPayment,
      loanTermMonths: months,
      bufferMonths: plan.bufferMonths,
      costs,
      monthlyReturn: returnAt,
      opportunityMonthlyRate: expectedRate,
      onMonth: ({ saleValue, cashReserve }: InvestmentTimelinePoint) =>
        moneyByMonth.push(saleValue + cashReserve),
    });
    const depletedMonth =
      missing > 0 ? Math.floor(invested / monthlyPayment) : path.depletedMonth;
    const totalInterest = monthlyPayment * months + returnedValue - principal;
    return {
      advantageVsCash:
        path.portfolioEarnings -
        totalInterest -
        path.shortfallOpportunityCost -
        processingFee,
      depletedMonth,
      paidFromPocket: path.totalShortfall + missing,
      // Kasnije rezervu dopunjava korisnik, pa to nije novac koji ima za krizu.
      moneyByMonth: moneyByMonth.map((money, month) =>
        missing > 0
          ? Math.max(invested - monthlyPayment * month, 0)
          : depletedMonth !== null && month >= depletedMonth
            ? 0
            : money,
      ),
    };
  }

  const account = new InvestmentAccount(invested, costs);
  moneyByMonth.push(account.saleValue);
  for (let month = 1; month <= months; month++) {
    account.grow(returnAt(month));
    moneyByMonth.push(account.saleValue);
  }

  // Kupac za keš ulaže iznos rate, pa kriza pogađa i njega. Poslednje rate ne
  // ulaže, jer očekivana zarada ne bi pokrila ni proviziju.
  let cashBuyerMoney = 0;
  for (let month = 1; month <= months; month++) {
    const isWorthInvesting =
      netFutureValue(monthlyPayment, expectedRate, months - month, costs) >
      monthlyPayment;
    if (!isWorthInvesting) {
      cashBuyerMoney += monthlyPayment;
      continue;
    }
    const deposit = new InvestmentAccount(monthlyPayment, costs);
    for (let later = month + 1; later <= months; later++) {
      deposit.grow(returnAt(later));
    }
    cashBuyerMoney += deposit.liquidate();
  }
  return {
    advantageVsCash:
      account.liquidate() - cashBuyerMoney - returnedValue - processingFee,
    depletedMonth: null,
    paidFromPocket: 0,
    moneyByMonth,
  };
}

/** Dno i oporavak same vrednosti ulaganja, bez podizanja novca za rate. */
function findDrop(returnAt: MonthlyReturn, months: number) {
  let value = 1;
  let lowest = { value: 1, month: 0 };
  let recoveredMonth: number | null = null;
  for (let month = 1; month <= months; month++) {
    value *= 1 + returnAt(month);
    if (value < lowest.value) {
      lowest = { value, month };
      recoveredMonth = null;
    } else if (recoveredMonth === null && lowest.month > 0 && value >= 1) {
      recoveredMonth = month;
    }
  }
  return {
    dropPct: Math.round((1 - lowest.value) * 1000) / 10,
    lowestMonth: lowest.month,
    recoveredMonth,
  };
}

const STATUS_ORDER: CrisisStatus[] = ['ok', 'caution', 'bad'];
const worse = (a: CrisisStatus, b: CrisisStatus) =>
  STATUS_ORDER.indexOf(a) > STATUS_ORDER.indexOf(b) ? a : b;

export function buildCrisisTest(input: CrisisTestInput): CrisisTest {
  const { plan, income, savings, isVariable } = input;
  const { months } = plan;
  const { principal, upfront, monthlyPayment } = getPlanFigures(plan);
  const expectedRate = input.expectedReturnPct / 100 / 12;
  const otherObligations = income.externalMonthlyDebt;

  // Plan polazi od toga da korisnik ima celu cenu vozila. Koliko zaista ostaje
  // posle učešća i obrade zna se samo uz unetu ušteđevinu.
  const left = savings === null ? principal : Math.max(savings - upfront, 0);
  const invested = Math.min(left, principal);
  const spare = left - invested;

  const run = (payment: number, returnAt: MonthlyReturn) => {
    const planned = runPlan(plan, payment, returnAt, expectedRate, principal);
    const actual =
      invested === principal
        ? planned
        : runPlan(plan, payment, returnAt, expectedRate, invested);
    return {
      ...actual,
      advantageVsCash: planned.advantageVsCash,
      moneyByMonth: actual.moneyByMonth.map((money) => money + spare),
    };
  };

  const buildScenario = (
    key: CrisisScenario['key'],
    label: string,
    crisisReturns: number[],
    payment: number,
  ): CrisisScenario => {
    const returnAt: MonthlyReturn = (month) =>
      crisisReturns[month - 1] ?? expectedRate;
    const result = run(payment, returnAt);
    const drop = findDrop(returnAt, months);
    const money = result.moneyByMonth[drop.lowestMonth];
    const obligations = payment + otherObligations;
    const monthsCovered = Math.floor(money / obligations + 1e-9);
    const coversAll = monthsCovered >= months - drop.lowestMonth;

    let status: CrisisStatus =
      coversAll || monthsCovered >= SAFE_MONTHS
        ? 'ok'
        : monthsCovered >= MIN_MONTHS
          ? 'caution'
          : 'bad';
    const paysHimself =
      plan.scenario === 'financed' || result.paidFromPocket >= 1;
    if (plan.scenario === 'self_funding' && paysHimself) {
      status = worse(status, 'caution');
    }
    if (paysHimself) {
      const { projectedDtiPct, withinLimit } = assessCreditCapacity({
        monthlyNetIncome: income.monthlyNetIncome,
        existingMonthlyDebt: otherObligations,
        newInstallment: payment,
        maxDtiAllowed: input.maxDtiAllowed,
        source: income.source,
      });
      if (projectedDtiPct !== null && projectedDtiPct > 100) status = 'bad';
      else if (withinLimit === false) status = worse(status, 'caution');
    }

    return {
      key,
      label,
      ...drop,
      monthlyPayment: round(payment),
      moneyAtLowest: Math.round(money),
      monthsCovered,
      coversAll,
      depletedMonth: result.depletedMonth,
      paidFromPocket: round(result.paidFromPocket),
      advantageVsCash: round(result.advantageVsCash),
      status,
      moneyByMonth: roundAll(result.moneyByMonth),
    };
  };

  const higherPayment = isVariable
    ? calculateProductInstallment({
        productType: plan.productType,
        principal,
        annualRatePct: plan.annualRatePct + COMBINED_RATE_RISE_PP,
        months,
        residualValue: plan.vehicleValueAt(months),
      }).monthlyPayment
    : monthlyPayment;
  const monthlyDrop = Math.pow(1 - COMBINED_DROP_PCT / 100, 1 / 12) - 1;
  const expected = run(monthlyPayment, () => expectedRate);

  return {
    usesSavings: savings !== null,
    otherObligations: round(otherObligations),
    isRateFixed: !isVariable,
    expectedAdvantageVsCash: round(expected.advantageVsCash),
    expectedMoneyByMonth: roundAll(expected.moneyByMonth),
    scenarios: [
      ...HISTORICAL_CRISES.map((crisis) =>
        buildScenario(
          crisis.key,
          crisis.label,
          getPortfolioReturns(crisis, input.allocations),
          monthlyPayment,
        ),
      ),
      buildScenario(
        'combined',
        isVariable
          ? `Ulaganje padne ${COMBINED_DROP_PCT}%, a kamata poraste ${COMBINED_RATE_RISE_PP} p.p.`
          : `Ulaganje padne ${COMBINED_DROP_PCT}% za godinu dana`,
        Array<number>(12).fill(monthlyDrop),
        higherPayment,
      ),
    ],
  };
}
