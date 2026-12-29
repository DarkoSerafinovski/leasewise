import { ValidateBy, type ValidationOptions } from 'class-validator';

/** Kontrolna cifra PIB-a za prvih osam cifara (ISO 7064, MOD 11,10). */
export function getPibCheckDigit(firstEight: string): number {
  let product = 10;
  for (const digit of firstEight) {
    const sum = (product + Number(digit)) % 10 || 10;
    product = (sum * 2) % 11;
  }
  return (11 - product) % 10;
}

/** Hvata greške u kucanju; ne potvrđuje da firma sa tim PIB-om postoji. */
export function isValidPib(value: unknown): boolean {
  return (
    typeof value === 'string' &&
    /^[1-9]\d{8}$/.test(value) &&
    getPibCheckDigit(value.slice(0, 8)) === Number(value[8])
  );
}

export const IsPib = (options?: ValidationOptions): PropertyDecorator =>
  ValidateBy({ name: 'isPib', validator: { validate: isValidPib } }, options);
