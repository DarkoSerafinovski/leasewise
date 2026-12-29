import {
  netFutureValue,
  netFutureValueOfMonthlySeries,
  type InvestmentCostRates,
} from './investment-account';
import { calculateAnnuityPayment } from './loan-math';
import { remainingDebtAfter } from './wealth-timeline';

/**
 * Prevremena otplata i refinansiranje kredita i finansijskog lizinga.
 *
 * Fizička lica i preduzetnici, član 48 Zakona o zaštiti korisnika finansijskih
 * usluga („Sl. glasnik RS“, 19/2025), koji važi i za lizing:
 * - naknada je najviše 1% prevremeno otplaćenog iznosa, a 0,5% kada je do kraja
 *   ostalo godinu dana ili manje, i nikad veća od preostale kamate;
 * - računa se samo na deo preko 1.200.000 RSD u 12 meseci (tumačenje NBS);
 * - kod promenljive kamate je nema, osim kod stambenih kredita;
 * - vraća se srazmeran deo unapred plaćene obrade.
 * Davalac ne sme da naplati više od svoje štete, pa stvarna naknada može da bude
 * manja od ove.
 *
 * Firme taj zakon ne štiti i naknadu određuje ugovor. Ovde je 3% preostalog duga,
 * najviše preostala kamata (tarifnik UniCredit Leasing Srbija), bez povraćaja obrade.
 */
export const FREE_REPAYMENT_RSD = 1_200_000;
/** Kurs za prag iz zakona; dinar je godinama oko ove vrednosti. */
export const RSD_PER_EUR = 117.2;
export const COMPANY_REPAYMENT_FEE_PCT = 3;

const RATE_DROPS = [1, 2, 3];

export interface EarlyRepaymentInput {
  principal: number;
  annualRatePct: number;
  monthlyPayment: number;
  months: number;
  /** Plaćen trošak obrade, u evrima. */
  processingFee: number;
  isRental: boolean;
  isVariable: boolean;
  isMortgage: boolean;
  isCompany: boolean;
  monthlyReturnRate: number;
  costs: InvestmentCostRates;
}

/** Ishod kada se ceo dug vrati posle `month` plaćenih rata. */
export interface RepaymentPoint {
  month: number;
  remainingDebt: number;
  /** Kamata koja se više ne plaća. */
  interestLeft: number;
  fee: number;
  feeRefund: number;
  /** Dug i naknada, umanjeni za vraćeni deo obrade. */
  payNow: number;
  /** `interestLeft` − `fee` + `feeRefund`. */
  saving: number;
}

export interface RefinancingVariant {
  annualRatePct: number;
  monthlyPayment: number;
  saving: number;
}

export interface EarlyRepayment {
  isCompany: boolean;
  isVariable: boolean;
  /** Koliko fizičko lice u 12 meseci vraća bez naknade; za firme `null`. */
  freeAmount: number | null;
  /** Od početka do kraja roka. */
  points: RepaymentPoint[];
  /** Primer: posle godinu dana, a kod kratkih rokova na polovini. */
  exampleMonth: number;
  /**
   * Koliko se na kraju roka ima više (+) kada se u mesecu primera vrati dug, a
   * rate ulažu, nego kada se isti novac uloži, a rate plaćaju.
   */
  advantageVsInvesting: number;
  /** Nov kredit u mesecu primera, za preostali dug i preostali broj rata. */
  refinancing: {
    /** Trošak obrade novog kredita, isti procenat kao sada. */
    newLoanFee: number;
    /** Najviša kamata uz koju se ne gubi; `null` kada se ne isplati ni uz 0%. */
    breakEvenRatePct: number | null;
    variants: RefinancingVariant[];
  };
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Najveća naknada za prevremenu otplatu celog duga. */
export function repaymentFee(
  input: Pick<EarlyRepaymentInput, 'isCompany' | 'isVariable' | 'isMortgage'>,
  debt: number,
  monthsLeft: number,
  interestLeft: number,
): number {
  if (input.isCompany) {
    return Math.min((debt * COMPANY_REPAYMENT_FEE_PCT) / 100, interestLeft);
  }
  if (input.isVariable && !input.isMortgage) return 0;
  const charged = Math.max(debt - FREE_REPAYMENT_RSD / RSD_PER_EUR, 0);
  const maxPct = monthsLeft > 12 ? 1 : 0.5;
  return Math.min((charged * maxPct) / 100, interestLeft);
}

function repayAfter(input: EarlyRepaymentInput, month: number): RepaymentPoint {
  const { principal, annualRatePct, monthlyPayment, months } = input;
  const monthsLeft = months - month;
  const debt = remainingDebtAfter(
    principal,
    annualRatePct,
    monthlyPayment,
    month,
    months,
  );
  const interestLeft = Math.max(monthlyPayment * monthsLeft - debt, 0);
  const fee = repaymentFee(input, debt, monthsLeft, interestLeft);
  const feeRefund = input.isCompany
    ? 0
    : (input.processingFee * monthsLeft) / months;
  return {
    month,
    remainingDebt: round(debt),
    interestLeft: round(interestLeft),
    fee: round(fee),
    feeRefund: round(feeRefund),
    payNow: round(debt + fee - feeRefund),
    saving: round(interestLeft - fee + feeRefund),
  };
}

/**
 * Najviša kamata uz koju nov kredit za isti dug i broj rata ne košta više od
 * sadašnjeg, zajedno sa jednokratnim troškom; `null` kada ne vredi ni uz 0%.
 */
export function findBreakEvenRate(terms: {
  debt: number;
  monthsLeft: number;
  monthlyPayment: number;
  annualRatePct: number;
  switchCost: number;
}): number | null {
  const { debt, monthsLeft, monthlyPayment, switchCost } = terms;
  const savingAt = (ratePct: number) =>
    (monthlyPayment - calculateAnnuityPayment(debt, ratePct, monthsLeft)) *
      monthsLeft -
    switchCost;
  if (savingAt(0) < 0) return null;
  // Ušteda opada sa kamatom, pa se granica nalazi polovljenjem.
  let low = 0;
  let high = terms.annualRatePct + 5;
  for (let step = 0; step < 40; step++) {
    const middle = (low + high) / 2;
    if (savingAt(middle) >= 0) low = middle;
    else high = middle;
  }
  // Naniže, da uz prikazanu kamatu stvarno nema gubitka.
  return Math.floor(low * 100) / 100;
}

function refinance(
  input: EarlyRepaymentInput,
  point: RepaymentPoint,
): EarlyRepayment['refinancing'] {
  const { annualRatePct, principal } = input;
  const monthsLeft = input.months - point.month;
  const debt = point.remainingDebt;
  const newLoanFee = (debt * input.processingFee) / principal;
  const cost = point.fee - point.feeRefund + newLoanFee;
  const variantAt = (ratePct: number): RefinancingVariant => {
    const payment = calculateAnnuityPayment(debt, ratePct, monthsLeft);
    return {
      annualRatePct: round(ratePct),
      monthlyPayment: round(payment),
      saving: round((input.monthlyPayment - payment) * monthsLeft - cost),
    };
  };

  return {
    newLoanFee: round(newLoanFee),
    breakEvenRatePct: findBreakEvenRate({
      debt,
      monthsLeft,
      monthlyPayment: input.monthlyPayment,
      annualRatePct,
      switchCost: cost,
    }),
    variants: RATE_DROPS.map((drop) => annualRatePct - drop)
      .filter((ratePct) => ratePct > 0)
      .map(variantAt),
  };
}

/** `null` kod zakupa, jer nema duga koji se otplaćuje, i kada nema šta da se vrati. */
export function buildEarlyRepayment(
  input: EarlyRepaymentInput,
): EarlyRepayment | null {
  const { months, principal, monthlyPayment, monthlyReturnRate, costs } = input;
  if (input.isRental || principal <= 0 || months < 2) return null;

  const points = Array.from({ length: months + 1 }, (_, month) =>
    repayAfter(input, month),
  );
  const exampleMonth = Math.min(12, Math.floor(months / 2));
  const example = points[exampleMonth];
  const monthsLeft = months - exampleMonth;

  return {
    isCompany: input.isCompany,
    isVariable: input.isVariable,
    freeAmount: input.isCompany
      ? null
      : Math.floor(FREE_REPAYMENT_RSD / RSD_PER_EUR / 100) * 100,
    points,
    exampleMonth,
    advantageVsInvesting: round(
      netFutureValueOfMonthlySeries(
        monthlyPayment,
        monthlyReturnRate,
        monthsLeft,
        costs,
      ) - netFutureValue(example.payNow, monthlyReturnRate, monthsLeft, costs),
    ),
    refinancing: refinance(input, example),
  };
}
