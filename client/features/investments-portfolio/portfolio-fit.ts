/**
 * Da li rizik portfolija staje u nivo rizika korisnika (oba 0-1), kao u oceni
 * podobnosti na serveru. `null` dok nešto od ta dva nije poznato.
 */
export function fitsRiskProfile(
  riskScore: number | null | undefined,
  maxRiskScore: number | undefined,
): boolean | null {
  if (riskScore == null || maxRiskScore === undefined) return null;
  return riskScore <= maxRiskScore + 1e-9;
}

/** Prvo predlozi koji odgovaraju, od najbližeg granici, pa ostali od najblažeg. */
export function sortByFit<T extends { riskScore?: number | null }>(
  items: T[],
  maxRiskScore: number | undefined,
): T[] {
  if (maxRiskScore === undefined) return items;
  const rank = ({ riskScore }: T) => {
    const fits = fitsRiskProfile(riskScore, maxRiskScore);
    if (fits === null) return Infinity;
    return fits ? maxRiskScore - riskScore! : 1 + riskScore!;
  };
  return [...items].sort((a, b) => rank(a) - rank(b));
}
