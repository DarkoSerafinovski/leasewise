import type { OfferTerms } from "./types/product";

/** Granice klizača na strani ponuda. */
export const TERM_LIMITS = {
  downPaymentPct: { min: 0, max: 90 },
  tenureMonths: { min: 12, max: 84 },
};

/**
 * Učešće i rok putuju kroz adresu od kalkulatora do forme simulacije, pa rade
 * i posle prijave i u novoj kartici. Neispravna vrednost se zanemaruje.
 */
export function readFinancingTerms(
  params: Pick<URLSearchParams, "get">,
): Partial<OfferTerms> {
  const terms: Partial<OfferTerms> = {};
  for (const name of ["downPaymentPct", "tenureMonths"] as const) {
    const { min, max } = TERM_LIMITS[name];
    const value = Number(params.get(name) || NaN);
    if (value >= min && value <= max) terms[name] = Math.round(value);
  }
  return terms;
}

/** Uslovi u granicama proizvoda, npr. bar 20% učešća i najviše 71 mesec. */
export function clampTerms(
  terms: OfferTerms,
  limits?: { minDownPaymentPct: number; maxTenureMonths: number } | null,
): OfferTerms {
  return {
    downPaymentPct: Math.max(
      terms.downPaymentPct,
      Math.ceil(limits?.minDownPaymentPct ?? 0),
    ),
    tenureMonths: Math.min(
      terms.tenureMonths,
      limits?.maxTenureMonths ?? TERM_LIMITS.tenureMonths.max,
    ),
  };
}

export function toTermsQuery(terms: Partial<OfferTerms>): string {
  const query = new URLSearchParams();
  Object.entries(terms).forEach(([name, value]) =>
    query.set(name, String(Math.round(value))),
  );
  return query.toString();
}
