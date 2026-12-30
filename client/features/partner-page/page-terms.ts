import type { PageTerms } from "./types/page";

export type TermField = Exclude<keyof PageTerms, "months">;

interface Field {
  name: TermField;
  label: string;
  unit: string;
  min: number;
  max: number;
  isInteger?: boolean;
}

/** Granice su iste kao u `PageOffersDto` na serveru. */
export const TERM_FIELDS: Field[] = [
  { name: "price", label: "Cena vozila", unit: "€", min: 1000, max: 1000000 },
  { name: "downPaymentPct", label: "Učešće", unit: "%", min: 0, max: 90 },
  {
    name: "vehicleAgeYears",
    label: "Starost (0 je novo)",
    unit: "god.",
    min: 0,
    max: 30,
    isInteger: true,
  },
];

export const TERM_MONTHS = [24, 36, 48, 60, 72, 84];

/** Vrednosti polja su tekst, da prazno polje ne postane nula. */
export interface TermsForm {
  values: Record<TermField, string>;
  months: number;
}

export const INITIAL_TERMS: TermsForm = {
  values: { price: "20000", downPaymentPct: "20", vehicleAgeYears: "0" },
  months: 48,
};

export type TermErrors = Partial<Record<TermField, string>>;

/** `terms` postoji samo kada je ceo unos ispravan. */
export function readTerms({ values, months }: TermsForm): {
  errors: TermErrors;
  terms: PageTerms | null;
} {
  const errors: TermErrors = {};
  const terms: PageTerms = {
    price: 0,
    downPaymentPct: 0,
    vehicleAgeYears: 0,
    months,
  };
  for (const { name, min, max, isInteger } of TERM_FIELDS) {
    const text = values[name].trim().replace(",", ".");
    const value = Number(text);
    if (
      !text ||
      !(value >= min && value <= max) ||
      (isInteger && !Number.isInteger(value))
    ) {
      errors[name] =
        `Od ${min.toLocaleString("sr-RS")} do ${max.toLocaleString("sr-RS")}.`;
    }
    terms[name] = value;
  }
  return { errors, terms: Object.keys(errors).length > 0 ? null : terms };
}
