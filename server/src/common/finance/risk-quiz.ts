/** Najveći odgovor: svako pitanje ima četiri ponuđena, od najopreznijeg (0). */
export const MAX_QUIZ_ANSWER = 3;

/** Odgovori iz upitnika o riziku, redom od 0 (najoprezniji) do 3. */
export interface RiskQuizAnswers {
  /** Šta radi kada ulaganje padne 20%. */
  lossReaction: number;
  /** Koji raspon ishoda bira za istu sumu. */
  outcomeRange: number;
  /** Kada mu novac može zatrebati. */
  horizon: number;
  /** Koliko dugo bi sam plaćao ratu kada uloženi novac to više ne može. */
  lossCapacity: number;
  /** Koliko je do sada ulagao. */
  experience: number;
}

/** Rizik koji odgovara korisniku, na skali `risk_tolerances.max_risk_score`. */
const RISK_SCORES = [0.25, 0.5, 0.75, 1];

/**
 * Spremnost na rizik je prosek prva dva odgovora, zaokružen naniže. Ograničavaju
 * je rok i mogućnost da se rata plaća i posle gubitka: novac koji uskoro treba,
 * ili bez kog nema ko da plati ratu, ne sme u rizična ulaganja.
 */
export function deriveRiskScore(answers: RiskQuizAnswers): number {
  const willingness = Math.floor(
    (answers.lossReaction + answers.outcomeRange) / 2,
  );
  return RISK_SCORES[
    Math.min(willingness, answers.horizon, answers.lossCapacity)
  ];
}

/** Do kada novac može zatrebati, po odgovoru; poslednji je bez granice. */
const HORIZON_MONTHS = [12, 36, 60, null];

export function getHorizonMonths(horizon: number | null): number | null {
  return horizon === null ? null : (HORIZON_MONTHS[horizon] ?? null);
}

/** Posle toliko meseci odgovori se smatraju zastarelim. */
const QUIZ_VALID_MONTHS = 12;

export function isQuizExpired(lastTestDate: Date, now = new Date()): boolean {
  const validUntil = new Date(lastTestDate);
  validUntil.setMonth(validUntil.getMonth() + QUIZ_VALID_MONTHS);
  return validUntil <= now;
}

/** `new_question`: popunjen je pre pitanja o plaćanju rate posle gubitka. */
export type RenewalReason = 'expired' | 'new_question';

export function getRenewalReason(
  lastTestDate: Date,
  lossCapacity: number | null,
  now = new Date(),
): RenewalReason | null {
  if (isQuizExpired(lastTestDate, now)) return 'expired';
  return lossCapacity === null ? 'new_question' : null;
}

/** `experience_levels.access_level`: 1 je bez iskustva. */
export function deriveAccessLevel(answers: RiskQuizAnswers): number {
  return answers.experience + 1;
}

/**
 * Najviši nivo koji ne prelazi traženu vrednost, a ako takvog nema, najniži.
 * Nivoe uređuje admin, pa se ne oslanjamo na njihove nazive ni ID-jeve.
 */
export function pickLevel<T>(
  levels: T[],
  getValue: (level: T) => number,
  target: number,
): T | undefined {
  const sorted = [...levels].sort((a, b) => getValue(a) - getValue(b));
  return (
    sorted.filter((level) => getValue(level) <= target + 1e-9).at(-1) ??
    sorted[0]
  );
}
