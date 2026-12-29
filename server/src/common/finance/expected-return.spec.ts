import { expectedAnnualReturnPct } from './expected-return';

describe('expectedAnnualReturnPct', () => {
  it.each([
    ['zlato: jakih 5 godina', '16.12', '11.40', 11.4],
    ['bitkoin: jakih 10 godina', '1.69', '54.54', 1.69],
    ['obveznice: negativan prinos ostaje negativan', '-1.50', '0.17', -1.5],
    ['poredi brojeve, a ne tekst', '9.88', '10.30', 9.88],
  ])('%s', (_name, y5, y10, expected) => {
    expect(
      expectedAnnualReturnPct({ avg_yield_5y: y5, avg_yield_10y: y10 }),
    ).toBe(expected);
  });

  it('bez podataka je 0', () => {
    expect(expectedAnnualReturnPct(null)).toBe(0);
    expect(expectedAnnualReturnPct(undefined)).toBe(0);
  });
});
