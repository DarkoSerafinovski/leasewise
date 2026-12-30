/** Dani koje korisnik bira; duži periodi su celi brojevi nedelja. */
export const PERIOD_DAYS = [30, 91, 364] as const;
export type PeriodDays = (typeof PERIOD_DAYS)[number];

export const TIME_ZONE = 'Europe/Belgrade';
const DAY_MS = 86_400_000;

/** Oba dana su uključena, u obliku `2026-12-30`. */
export interface DayRange {
  from: string;
  to: string;
}

export interface Period {
  days: PeriodDays;
  current: DayRange;
  /** Isto toliko dana neposredno pre izabranog perioda. */
  previous: DayRange;
}

export const addDays = (day: string, amount: number) =>
  new Date(Date.parse(day) + amount * DAY_MS).toISOString().slice(0, 10);

export function getPeriod(days: PeriodDays, now = new Date()): Period {
  // `en-CA` daje datum kao 2026-12-30.
  const today = now.toLocaleDateString('en-CA', { timeZone: TIME_ZONE });
  const from = addDays(today, 1 - days);
  return {
    days,
    current: { from, to: today },
    previous: { from: addDays(from, -days), to: addDays(from, -1) },
  };
}

export interface DayCount {
  day: string;
  count: number;
}

/** Stubići grafikona: dan za 30 dana, a nedelja za duže periode. */
export function toTimeline({ days, current }: Period, rows: DayCount[]) {
  const size = days === 30 ? 1 : 7;
  return Array.from({ length: days / size }, (_, index) => {
    const from = addDays(current.from, index * size);
    const to = addDays(from, size - 1);
    const count = rows
      .filter(({ day }) => day >= from && day <= to)
      .reduce((sum, row) => sum + row.count, 0);
    return { from, to, count };
  });
}

/** Jedan broj uz isti broj iz prethodnog perioda. */
export interface Step {
  key: string;
  now: number;
  /** `null` kada se u prethodnom periodu to još nije brojalo. */
  before: number | null;
}

/** Posete se broje tek od uvođenja statistike, pa starije ne znače nulu. */
export const wasCounted = (since: string | null, { previous }: Period) =>
  since !== null && since <= previous.from;
