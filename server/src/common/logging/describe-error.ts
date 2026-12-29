/**
 * Bezbedan opis greške za log: ime, kod i poruka, bez `parameters`, `query`,
 * `detail` i ostalih polja koja kod TypeORM/pg grešaka nose podatke iz zahteva
 * (heš lozinke, email). Ne loguje se ceo objekat greške.
 */
export function describeError(error: unknown): string {
  if (error instanceof Error) {
    const code = (error as { code?: unknown }).code;
    const codePart =
      typeof code === 'string' || typeof code === 'number' ? ` [${code}]` : '';
    return `${error.name}${codePart}: ${error.message}`;
  }
  return typeof error === 'string' ? error : 'Nepoznata greška';
}
