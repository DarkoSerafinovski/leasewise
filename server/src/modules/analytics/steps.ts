import type { ProductCounts } from './analytics-queries.service';
import type { Step } from './period';

const OFFER_STEPS = ['views', 'simulations', 'inquiries', 'won'] as const;
export type OfferTotals = Record<(typeof OFFER_STEPS)[number], number>;

export function sumProducts(products: ProductCounts[]): OfferTotals {
  const total: OfferTotals = { views: 0, simulations: 0, inquiries: 0, won: 0 };
  for (const product of products) {
    for (const key of OFFER_STEPS) total[key] += product[key];
  }
  return total;
}

/** Put kupca od otvorene ponude do dogovora. */
export function toOfferSteps(
  current: ProductCounts[],
  previous: ProductCounts[],
  hasPreviousViews: boolean,
): Step[] {
  const now = sumProducts(current);
  const before = sumProducts(previous);
  return OFFER_STEPS.map((key) => ({
    key,
    now: now[key],
    before: key === 'views' && !hasPreviousViews ? null : before[key],
  }));
}
