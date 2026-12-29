import type { WealthTimelinePoint } from './wealth-timeline';

/** Oprezna varijanta: vozilo se proda toliko jeftinije od procene. */
export const CAUTIOUS_SALE_DISCOUNT_PCT = 10;

/** Da li prodaja vozila pre kraja roka pokriva preostali dug. */
export interface VehicleDebt {
  /** Od ovog meseca do kraja roka vozilo vredi bar koliko i dug (0 = odmah). */
  coveredFromMonth: number;
  /** Isto, kada se vozilo proda `saleDiscountPct` jeftinije od procene. */
  cautiousCoveredFromMonth: number;
  saleDiscountPct: number;
  /** Mesec u kom bi najviše nedostajalo; `null` kada prodaja uvek pokriva dug. */
  largestGap: { month: number; amount: number } | null;
}

type DebtPoint = Pick<
  WealthTimelinePoint,
  'month' | 'vehicleValue' | 'remainingDebt'
>;

/**
 * Čita se iz stanja po mesecima, pa radi i za ranije sačuvane simulacije.
 * `null` kod zakupa (vozilo nije korisnikovo) i kada vrednost nije poznata.
 */
export function buildVehicleDebt(
  timeline: DebtPoint[] | null,
  isRental: boolean,
): VehicleDebt | null {
  if (isRental || !timeline?.length) return null;
  const points: { month: number; value: number; debt: number }[] = [];
  for (const { month, vehicleValue, remainingDebt } of timeline) {
    if (typeof vehicleValue !== 'number') return null;
    points.push({ month, value: vehicleValue, debt: remainingDebt });
  }

  // Posle poslednjeg meseca sa manjkom: dug može da pretekne vrednost i kasnije.
  const coveredFrom = (saleShare: number) =>
    points.reduce(
      (from, { month, value, debt }) =>
        value * saleShare < debt ? month + 1 : from,
      0,
    );
  const worst = points.reduce((lowest, point) =>
    point.value - point.debt < lowest.value - lowest.debt ? point : lowest,
  );
  const gap = Math.round((worst.debt - worst.value) * 100) / 100;

  return {
    coveredFromMonth: coveredFrom(1),
    cautiousCoveredFromMonth: coveredFrom(1 - CAUTIOUS_SALE_DISCOUNT_PCT / 100),
    saleDiscountPct: CAUTIOUS_SALE_DISCOUNT_PCT,
    largestGap: gap > 0 ? { month: worst.month, amount: gap } : null,
  };
}
