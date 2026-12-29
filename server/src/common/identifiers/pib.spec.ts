import { getPibCheckDigit, isValidPib } from './pib';

describe('PIB', () => {
  // Javni PIB-ovi: NIS i Telekom Srbija.
  it.each(['104052135', '100002887'])('%s je ispravan', (pib) => {
    expect(isValidPib(pib)).toBe(true);
  });

  it('svaka pogrešna cifra se otkriva', () => {
    const pib = '104052135';
    for (let i = 0; i < pib.length; i += 1) {
      for (let digit = 0; digit <= 9; digit += 1) {
        if (String(digit) === pib[i]) continue;
        const changed = pib.slice(0, i) + String(digit) + pib.slice(i + 1);
        expect(isValidPib(changed)).toBe(false);
      }
    }
  });

  it('odbija pogrešnu dužinu, slova i vrednost koja nije tekst', () => {
    for (const value of [
      '',
      '10405213',
      '1040521350',
      '10405213A',
      ' 104052135',
      104052135,
      null,
    ]) {
      expect(isValidPib(value)).toBe(false);
    }
  });

  it('kontrolna cifra je uvek jedna cifra', () => {
    for (let base = 10_000_001; base < 10_000_200; base += 1) {
      const digit = getPibCheckDigit(String(base));
      expect(digit).toBeGreaterThanOrEqual(0);
      expect(digit).toBeLessThanOrEqual(9);
    }
  });
});
