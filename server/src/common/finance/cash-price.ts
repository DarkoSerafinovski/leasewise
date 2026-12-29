import type { FinancingWay } from './financing-comparison';
import {
  evaluatePlan,
  getPlanFigures,
  type FinancingPlan,
} from './financing-plan';
import { requiredReturnPct } from './recommendations';

/**
 * „Cena keša“: koliko kupac za keš propušta (ili štedi) u odnosu na najbolju
 * ponudu uz koju vozilo takođe ostaje njegovo, kredit ili finansijski lizing.
 */
export interface CashPrice {
  way: FinancingWay;
  /** Novac koji uz finansiranje ne odlazi odmah na vozilo. */
  freedMoney: number;
  /** Kamata i obrada za ceo rok. */
  financingCost: number;
  /** Prvi ishod je uz očekivani prinos, zatim upola manji, pa bez prinosa. */
  outcomes: CashPriceOutcome[];
  /** Prinos od kog je finansiranje bolje od keša; `null`: ni uz najviši. */
  breakEvenReturnPct: number | null;
}

export interface CashPriceOutcome {
  annualReturnPct: number;
  /** Zarada oslobođenog novca, umanjena za ono što bi kupac za keš zaradio na ratama. */
  extraEarnings: number;
  /** Više (+) ili manje (-) nego uz keš. */
  advantageVsCash: number;
}

const round = (value: number) => Math.round(value * 100) / 100;

export function buildCashPrice(
  purchases: { way: FinancingWay; plan: FinancingPlan | null }[],
  expectedReturnPct: number,
): CashPrice | null {
  let best: { way: FinancingWay; plan: FinancingPlan; value: number } | null =
    null;
  for (const { way, plan } of purchases) {
    if (!plan) continue;
    const value = evaluatePlan(plan, expectedReturnPct).advantageVsCash;
    if (!best || value > best.value) best = { way, plan, value };
  }
  if (!best) return null;

  const { way, plan } = best;
  const figures = getPlanFigures(plan);
  const financingCost = figures.totalInterest + figures.processingFee;
  const returns = new Set([
    expectedReturnPct,
    Math.min(expectedReturnPct, expectedReturnPct / 2),
    Math.min(expectedReturnPct, 0),
  ]);
  return {
    way,
    freedMoney: round(figures.principal),
    financingCost: round(financingCost),
    outcomes: [...returns].map((annualReturnPct) => {
      const { advantageVsCash } = evaluatePlan(plan, annualReturnPct);
      return {
        annualReturnPct: round(annualReturnPct),
        extraEarnings: round(advantageVsCash + financingCost),
        advantageVsCash: round(advantageVsCash),
      };
    }),
    breakEvenReturnPct: requiredReturnPct(
      (pct) => evaluatePlan(plan, pct).advantageVsCash >= 0,
    ),
  };
}
