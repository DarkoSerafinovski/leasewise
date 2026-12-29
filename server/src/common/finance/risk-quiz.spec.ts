import {
  deriveAccessLevel,
  deriveRiskScore,
  getHorizonMonths,
  getRenewalReason,
  pickLevel,
  type RiskQuizAnswers,
} from './risk-quiz';

const answers = (overrides: Partial<RiskQuizAnswers>): RiskQuizAnswers => ({
  lossReaction: 3,
  outcomeRange: 3,
  horizon: 3,
  lossCapacity: 3,
  experience: 3,
  ...overrides,
});

describe('deriveRiskScore', () => {
  it('krajnji odgovori daju najniži i najviši rizik', () => {
    expect(deriveRiskScore(answers({ lossReaction: 0, outcomeRange: 0 }))).toBe(
      0.25,
    );
    expect(deriveRiskScore(answers({}))).toBe(1);
  });

  it('neslaganje dva odgovora se zaokružuje naniže', () => {
    expect(deriveRiskScore(answers({ lossReaction: 1, outcomeRange: 2 }))).toBe(
      0.5,
    );
    expect(deriveRiskScore(answers({ lossReaction: 3, outcomeRange: 0 }))).toBe(
      0.5,
    );
  });

  it('kratak rok ograničava rizik, a dug ga ne podiže', () => {
    expect(deriveRiskScore(answers({ horizon: 0 }))).toBe(0.25);
    expect(deriveRiskScore(answers({ lossReaction: 1, outcomeRange: 1 }))).toBe(
      0.5,
    );
  });

  it('rizik ograničava i to da li korisnik može sam da plaća ratu', () => {
    const scores = [0, 1, 2, 3].map((lossCapacity) =>
      deriveRiskScore(answers({ lossCapacity })),
    );
    expect(scores).toEqual([0.25, 0.5, 0.75, 1]);
  });

  it('iskustvo ne menja rizik, već samo nivo pristupa', () => {
    expect(deriveRiskScore(answers({ experience: 0 }))).toBe(1);
    expect(deriveAccessLevel(answers({ experience: 0 }))).toBe(1);
    expect(deriveAccessLevel(answers({ experience: 3 }))).toBe(4);
  });
});

describe('važenje upitnika', () => {
  const now = new Date('2026-12-28T12:00:00');

  it('ponavlja se posle godinu dana ili kada fali novo pitanje', () => {
    const reason = (date: string, lossCapacity: number | null = 2) =>
      getRenewalReason(new Date(date), lossCapacity, now);
    expect(reason('2025-12-28T11:00:00')).toBe('expired');
    expect(reason('2025-12-29T11:00:00')).toBeNull();
    expect(reason('2026-12-01T11:00:00', null)).toBe('new_question');
    expect(reason('2026-12-01T11:00:00', 0)).toBeNull();
  });

  it('odgovor o roku postaje broj meseci, a poslednji nema granicu', () => {
    expect([0, 1, 2, 3, null].map(getHorizonMonths)).toEqual([
      12,
      36,
      60,
      null,
      null,
    ]);
  });
});

describe('pickLevel', () => {
  const value = (level: number) => level;

  it('bira najviši nivo koji ne prelazi traženi', () => {
    expect(pickLevel([1, 0.25, 0.7, 0.5, 0.1], value, 0.75)).toBe(0.7);
    expect(pickLevel([0.5, 0.25], value, 0.5)).toBe(0.5);
  });

  it('kada su svi viši uzima najniži, a bez nivoa nema izbora', () => {
    expect(pickLevel([0.75, 0.5], value, 0.25)).toBe(0.5);
    expect(pickLevel([], value, 0.5)).toBeUndefined();
  });
});
