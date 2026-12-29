import { findBreakEvenRate, repaymentFee } from './early-repayment';
import { calculateAnnuityPayment } from './loan-math';
import { remainingDebtAfter } from './wealth-timeline';

/** Manja ušteda ne vredi truda oko novog kredita, pa se o njoj ne javlja. */
export const MIN_REFINANCING_SAVING_EUR = 200;

/** Obrada novog kredita za granicu kamate, kada ponuda još nije izabrana. */
export const ASSUMED_NEW_LOAN_FEE_PCT = 1;

/** Stanje kredita ili finansijskog lizinga na dan unosa. */
export interface TrackedDebt {
  remainingDebt: number;
  monthsLeft: number;
  annualRatePct: number;
  isVariable: boolean;
  isCompany: boolean;
  referenceDate: Date;
}

export interface CurrentDebt {
  monthsLeft: number;
  remainingDebt: number;
  monthlyPayment: number;
  annualRatePct: number;
  interestLeft: number;
  /** Najveća naknada ako se dug vrati danas. */
  exitFee: number;
}

export interface RefinancingOffer {
  productId: string;
  providerName: string;
  annualRatePct: number;
  isVariable: boolean;
  processingFeePct: number;
  maxMonths: number;
  /** Granice iznosa koji ponuda finansira. */
  minAmount: number | null;
  maxAmount: number | null;
}

export interface RefinancingChoice {
  productId: string;
  providerName: string;
  annualRatePct: number;
  isVariable: boolean;
  monthlyPayment: number;
  newLoanFee: number;
  /** Posle naknade za prevremenu otplatu i obrade novog kredita. */
  saving: number;
  isWorthwhile: boolean;
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Puni meseci između dva datuma. */
export function monthsBetween(from: Date, to: Date): number {
  const months =
    (to.getUTCFullYear() - from.getUTCFullYear()) * 12 +
    to.getUTCMonth() -
    from.getUTCMonth();
  if (months <= 0) return 0;
  // Unos 31. u mesecu sa 30 dana: mesec je pun poslednjeg dana.
  const daysInMonth = new Date(
    Date.UTC(to.getUTCFullYear(), to.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const dueDay = Math.min(from.getUTCDate(), daysInMonth);
  return to.getUTCDate() >= dueDay ? months : months - 1;
}

/**
 * Stanje danas. Kod promenljive kamate se za protekle mesece uzima sadašnja,
 * pa je dug procena dok ga korisnik ne osveži. `null` kada je otplaćen.
 */
export function getCurrentDebt(
  debt: TrackedDebt,
  now: Date,
): CurrentDebt | null {
  const { annualRatePct, monthsLeft: months } = debt;
  const paid = monthsBetween(debt.referenceDate, now);
  const monthsLeft = months - paid;
  if (monthsLeft <= 0) return null;
  const payment = calculateAnnuityPayment(
    debt.remainingDebt,
    annualRatePct,
    months,
  );
  const remainingDebt = remainingDebtAfter(
    debt.remainingDebt,
    annualRatePct,
    payment,
    paid,
    months,
  );
  const interestLeft = Math.max(payment * monthsLeft - remainingDebt, 0);
  return {
    monthsLeft,
    remainingDebt: round(remainingDebt),
    monthlyPayment: round(payment),
    annualRatePct,
    interestLeft: round(interestLeft),
    exitFee: round(
      repaymentFee(
        {
          isCompany: debt.isCompany,
          isVariable: debt.isVariable,
          isMortgage: false,
        },
        remainingDebt,
        monthsLeft,
        interestLeft,
      ),
    ),
  };
}

/**
 * Najbolja ponuda za isti dug i isti broj rata. Ko ima fiksnu kamatu ne dobija
 * promenljivu, jer bi manja rata bila zamena za rizik, a ne ušteda.
 */
export function findBestRefinancing(
  current: CurrentDebt,
  isVariable: boolean,
  offers: RefinancingOffer[],
): RefinancingChoice | null {
  const { remainingDebt: debt, monthsLeft } = current;
  let best: RefinancingChoice | null = null;
  for (const offer of offers) {
    if (
      (offer.isVariable && !isVariable) ||
      offer.maxMonths < monthsLeft ||
      debt < (offer.minAmount ?? 0) ||
      debt > (offer.maxAmount ?? Infinity)
    ) {
      continue;
    }
    const payment = calculateAnnuityPayment(
      debt,
      offer.annualRatePct,
      monthsLeft,
    );
    const newLoanFee = (debt * offer.processingFeePct) / 100;
    const saving = round(
      (current.monthlyPayment - payment) * monthsLeft -
        current.exitFee -
        newLoanFee,
    );
    if (best && saving <= best.saving) continue;
    best = {
      productId: offer.productId,
      providerName: offer.providerName,
      annualRatePct: round(offer.annualRatePct),
      isVariable: offer.isVariable,
      monthlyPayment: round(payment),
      newLoanFee: round(newLoanFee),
      saving,
      isWorthwhile: saving >= MIN_REFINANCING_SAVING_EUR,
    };
  }
  return best;
}

/** Ispod koje kamate vredi tražiti ponudu, i van našeg kataloga. */
export const getRefinancingLimit = (current: CurrentDebt): number | null =>
  findBreakEvenRate({
    debt: current.remainingDebt,
    monthsLeft: current.monthsLeft,
    monthlyPayment: current.monthlyPayment,
    annualRatePct: current.annualRatePct,
    switchCost:
      current.exitFee +
      (current.remainingDebt * ASSUMED_NEW_LOAN_FEE_PCT) / 100,
  });
