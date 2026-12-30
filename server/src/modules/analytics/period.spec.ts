import { getPeriod, toTimeline, wasCounted } from './period';

const NOW = new Date('2026-12-30T12:00:00Z');

describe('period statistike', () => {
  it('uključuje današnji dan, a prethodni period se nastavlja na njega', () => {
    expect(getPeriod(30, NOW)).toEqual({
      days: 30,
      current: { from: '2026-12-01', to: '2026-12-30' },
      previous: { from: '2026-11-01', to: '2026-11-30' },
    });
  });

  it('dan se računa po beogradskom vremenu', () => {
    const { current } = getPeriod(30, new Date('2026-12-30T23:30:00Z'));
    expect(current.to).toBe('2026-12-31');
  });

  it('30 dana ima stubić za svaki dan', () => {
    const period = getPeriod(30, NOW);
    const timeline = toTimeline(period, [
      { day: '2026-12-01', count: 2 },
      { day: '2026-12-30', count: 5 },
    ]);
    expect(timeline).toHaveLength(30);
    expect(timeline[0].count).toBe(2);
    expect(timeline[29]).toEqual({
      from: '2026-12-30',
      to: '2026-12-30',
      count: 5,
    });
  });

  it.each([91, 364] as const)('%i dana se sabira po nedeljama', (days) => {
    const period = getPeriod(days, NOW);
    const rows = [
      { day: period.current.from, count: 1 },
      { day: '2026-12-24', count: 2 },
      { day: '2026-12-30', count: 3 },
    ];
    const timeline = toTimeline(period, rows);
    expect(timeline).toHaveLength(days / 7);
    expect(timeline.at(-1)).toEqual({
      from: '2026-12-24',
      to: '2026-12-30',
      count: 5,
    });
    expect(timeline.reduce((sum, { count }) => sum + count, 0)).toBe(6);
  });

  it('ne poredi sa periodom u kom se posete nisu brojale', () => {
    const period = getPeriod(30, NOW);
    expect(wasCounted(null, period)).toBe(false);
    expect(wasCounted('2026-11-02', period)).toBe(false);
    expect(wasCounted('2026-11-01', period)).toBe(true);
  });
});
