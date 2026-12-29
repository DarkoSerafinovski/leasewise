import { MARKET_INSTRUMENTS } from './market-instrument.data';

describe('MARKET_INSTRUMENTS', () => {
  it('nema duplih tickera', () => {
    const tickers = MARKET_INSTRUMENTS.map((i) => i.ticker);
    expect(new Set(tickers).size).toBe(tickers.length);
  });

  it('svaki instrument ima korelaciju sa svim prethodnim, u opsegu (-1, 1)', () => {
    MARKET_INSTRUMENTS.forEach((instrument, index) => {
      expect(instrument.correlations).toHaveLength(index);
      instrument.correlations.forEach((c) =>
        expect(Math.abs(c)).toBeLessThan(1),
      );
    });
  });

  it('volatilnost je pozitivna, a najgora godina nije iznad nule', () => {
    MARKET_INSTRUMENTS.forEach(({ yields }) => {
      expect(yields.standard_deviation).toBeGreaterThan(0);
      expect(yields.worst_year_drawdown).toBeLessThanOrEqual(0);
    });
  });
});
