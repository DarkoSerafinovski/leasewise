export interface HistoricalYields {
  avg_yield_5y: number | string;
  avg_yield_10y: number | string;
}

/**
 * Očekivani godišnji prinos instrumenta (%) za simulacije: niži od istorijskih
 * proseka za 5 i 10 godina.
 *
 * Jedan izuzetno dobar period tako ne postaje prognoza: poslednjih 5 godina
 * zlata ili 10 godina bitkoina ne podiže rezultat, a loš period ga spušta.
 * Decimale iz baze stižu kao string. Bez podataka o prinosu vraća 0.
 */
export function expectedAnnualReturnPct(
  yields: HistoricalYields | null | undefined,
): number {
  if (!yields) return 0;
  return Math.min(Number(yields.avg_yield_5y), Number(yields.avg_yield_10y));
}
