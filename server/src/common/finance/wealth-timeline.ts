import {
  netFutureValue,
  type InvestmentCostRates,
  type InvestmentTimelinePoint,
} from './investment-account';

/**
 * „Koliko imate“ po mesecima: vozilo i novac kupca za keš, odnosno kupca koji
 * finansira vozilo, umanjeni za preostali dug.
 *
 * - Ulaganja se računaju kao da se tog meseca prodaju, posle poreza i provizije,
 *   pa je poslednji mesec isto što i krajnje stanje.
 * - Kupac za keš ulaže isti novac koji drugi kupac plaća iz džepa, u istom
 *   mesecu, a zadržava i trošak obrade.
 * - Razlika na kraju je `netBenefit` umanjen za trošak obrade.
 */
export interface WealthTimelinePoint extends InvestmentTimelinePoint {
  /** Procenjena vrednost vozila; `null` kada nije poznata. */
  vehicleValue: number | null;
  /** Novac kupca za keš. */
  cashBuyerMoney: number;
  /** Ulaganja i rezerva kupca koji finansira vozilo. */
  financedMoney: number;
  /** Preostali dug; kod zakupa 0, jer se vozilo vraća umesto otplate. */
  remainingDebt: number;
}

export interface WealthTimelineInput {
  timeline: InvestmentTimelinePoint[];
  /** Vrednost vozila posle `month` meseci. */
  vehicleValueAt: (month: number) => number | null;
  principal: number;
  annualRatePct: number;
  monthlyPayment: number;
  processingFee: number;
  isRental: boolean;
  /** Očekivana mesečna stopa ulaganja kupca za keš. */
  monthlyReturnRate: number;
  costs: InvestmentCostRates;
}

/** Dug posle `paidMonths` rata; ostatak od zaokruživanja rate nije dug. */
export function remainingDebtAfter(
  principal: number,
  annualRatePct: number,
  monthlyPayment: number,
  paidMonths: number,
  totalMonths: number,
): number {
  if (paidMonths >= totalMonths) return 0;
  const rate = annualRatePct / 100 / 12;
  let debt = principal;
  for (let month = 0; month < paidMonths; month++) {
    debt += debt * rate - monthlyPayment;
  }
  return Math.max(debt, 0);
}

export function buildWealthTimeline(
  input: WealthTimelineInput,
): WealthTimelinePoint[] {
  const { timeline, costs, monthlyReturnRate } = input;
  const totalMonths = timeline.length - 1;
  // Novac plaćen iz džepa u svakom mesecu; kupac za keš ga tada ulaže.
  const deposits = timeline.map(
    (point, i) => point.outOfPocket - (timeline[i - 1]?.outOfPocket ?? 0),
  );

  return timeline.map((point) => {
    const invested = deposits
      .slice(0, point.month + 1)
      .reduce(
        (sum, deposit, month) =>
          sum +
          netFutureValue(
            deposit,
            monthlyReturnRate,
            point.month - month,
            costs,
          ),
        0,
      );
    return {
      ...point,
      vehicleValue: input.vehicleValueAt(point.month),
      cashBuyerMoney: input.processingFee + invested,
      financedMoney: point.saleValue + point.cashReserve,
      remainingDebt: input.isRental
        ? 0
        : remainingDebtAfter(
            input.principal,
            input.annualRatePct,
            input.monthlyPayment,
            point.month,
            totalMonths,
          ),
    };
  });
}
