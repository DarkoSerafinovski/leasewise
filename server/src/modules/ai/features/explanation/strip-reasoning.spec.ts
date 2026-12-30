import { stripReasoning } from './strip-reasoning';

describe('stripReasoning', () => {
  it('uklanja <think> blok ispred analize', () => {
    expect(
      stripReasoning('<think>\nKorisnik želi...\n</think>\n\n# Analiza\nTekst'),
    ).toBe('# Analiza\nTekst');
  });

  it('uklanja više blokova i ne zavisi od velikih slova i atributa', () => {
    expect(
      stripReasoning('A <THINK a="1">x</THINK> B <think>y\nz</think> C'),
    ).toBe('A  B  C');
  });

  it('odbacuje sve pre zalutalog </think> (model nije poslao otvarajući tag)', () => {
    expect(stripReasoning('razmišljam...\n</think>\n## Presuda')).toBe(
      '## Presuda',
    );
  });

  it('nezatvoren <think> (presečen odgovor) se odbacuje do kraja', () => {
    expect(stripReasoning('# Analiza\nDeo 1\n<think>pa onda')).toBe(
      '# Analiza\nDeo 1',
    );
    expect(stripReasoning('<think>samo razmišljanje bez odgovora')).toBe('');
  });

  it('tekst bez reasoning-a ostaje isti (osim razmaka na krajevima)', () => {
    const md = '# Naslov\n\n- **Rata:** 450 EUR\n- Think < 5 nije tag';
    expect(stripReasoning(`  ${md}\n`)).toBe(md);
  });
});
