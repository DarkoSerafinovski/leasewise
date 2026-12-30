/** Oznake serija u ECB Data Portal-u, po nazivu stope iz tabele `index_rates`. */
const ECB_SERIES: Record<string, string> = {
  '1M EURIBOR': 'EURIBOR1MD_',
  '3M EURIBOR': 'EURIBOR3MD_',
  '6M EURIBOR': 'EURIBOR6MD_',
  '12M EURIBOR': 'EURIBOR1YD_',
};

const TIMEOUT_MS = 15_000;

/** Prosek stope za jedan mesec. */
export interface EuriborAverage {
  /** `GGGG-MM`. */
  period: string;
  value: number;
}

export const getEcbSeries = (name: string): string | undefined =>
  ECB_SERIES[name.trim().toUpperCase()];

/** Poslednji red CSV odgovora; kolone se traže po nazivu, ne po redosledu. */
export function parseEuribor(csv: string): EuriborAverage {
  const [header, ...rows] = csv.trim().split(/\r?\n/);
  const columns = header.split(',');
  const last = (rows[rows.length - 1] ?? '').split(',');
  const period = last[columns.indexOf('TIME_PERIOD')] ?? '';
  const text = last[columns.indexOf('OBS_VALUE')] ?? '';
  const value = Number(text);
  // Van ovih granica je greška u podacima, a ne stopa.
  if (
    !/^\d{4}-\d{2}$/.test(period) ||
    text === '' ||
    !(value > -5 && value < 20)
  ) {
    throw new Error('ECB odgovor nema ispravnu vrednost stope.');
  }
  return { period, value: Math.round(value * 1000) / 1000 };
}

/** Besplatan i bez ključa. ECB objavljuje mesečni prosek posle kraja meseca. */
export async function fetchEuribor(series: string): Promise<EuriborAverage> {
  const response = await fetch(
    `https://data-api.ecb.europa.eu/service/data/FM/M.U2.EUR.RT.MM.${series}.HSTA?lastNObservations=1&format=csvdata`,
    { signal: AbortSignal.timeout(TIMEOUT_MS) },
  );
  if (!response.ok) throw new Error(`ECB je vratio ${response.status}.`);
  return parseEuribor(await response.text());
}

const toPeriod = (date: Date) => date.toISOString().slice(0, 7);

/** Poslednji završen mesec, noviji podatak ne može da postoji. */
export const getLastFullMonth = (now: Date): string =>
  toPeriod(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)));

/**
 * Prosek ne sme da zameni noviji podatak. Vrednost koju je uneo administrator
 * (`source_period` je `null`) zato važi do proseka za mesec u kom je uneta.
 */
export const isNewer = (
  rate: { source_period: string | null; last_updated: Date },
  period: string,
): boolean =>
  rate.source_period === null
    ? period >= toPeriod(new Date(rate.last_updated))
    : period > rate.source_period;
