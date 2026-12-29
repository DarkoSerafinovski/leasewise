import { MARKET_INSTRUMENTS } from './market-instrument.data';
import { PORTFOLIO_TEMPLATES } from './portfolio-templates.data';

describe('PORTFOLIO_TEMPLATES', () => {
  const tickers = new Set(MARKET_INSTRUMENTS.map((i) => i.ticker));

  it.each(Object.entries(PORTFOLIO_TEMPLATES))(
    '%s: zbir je 100% i svi instrumenti postoje',
    (_name, composition) => {
      const total = Object.values(composition).reduce((a, b) => a + b, 0);
      expect(total).toBe(100);
      Object.keys(composition).forEach((t) => expect(tickers).toContain(t));
    },
  );
});
