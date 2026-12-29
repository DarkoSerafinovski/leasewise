import type { CarBody } from "@/components/public/Car";

type NumericInput = number | string | null | undefined;

const EMPTY = "-";

/** Decimale iz baze stižu kao string ("376319.86"), pa se ovde svode na broj. */
const toFiniteNumber = (value: NumericInput): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

/** Novac: `28.000 €`, `376.319,86 €`. Cele vrednosti su bez decimala. */
export function formatMoney(value: NumericInput, currency = "EUR"): string {
  const number = toFiniteNumber(value);
  if (number === null) return EMPTY;

  const rounded = Math.round(number * 100) / 100;
  const formatted = rounded.toLocaleString("sr-RS", {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  // Neprelomiv razmak: valuta ne sme sama u novi red.
  return `${formatted}\u00a0${currency === "EUR" ? "€" : currency}`;
}

/** Procenat (vrednost je već u procentima): `10%`, `6,34%`. */
export function formatPercent(value: NumericInput): string {
  const number = toFiniteNumber(value);
  if (number === null) return EMPTY;
  return `${number.toLocaleString("sr-RS", { maximumFractionDigits: 2 })}%`;
}

/** Površina: `80,13 m²`. */
export function formatArea(value: NumericInput): string {
  const number = toFiniteNumber(value);
  if (number === null) return EMPTY;
  return `${number.toLocaleString("sr-RS", { maximumFractionDigits: 2 })} m²`;
}

/** Zone upisane u bazu bez dijakritika; menja se samo prikaz, ne i vrednost. */
const LOCATION_ZONE_LABELS: Record<string, string> = {
  "Siri centar": "Širi centar",
};

export function formatLocationZone(zone: string): string {
  return LOCATION_ZONE_LABELS[zone] ?? zone;
}

/** Broj meseci: `71 mesec`, `84 meseca`, `60 meseci`. */
export function formatMonths(value: NumericInput): string {
  const number = toFiniteNumber(value);
  if (number === null) return EMPTY;

  const months = Math.round(number);
  const lastTwo = months % 100;
  const last = months % 10;
  if (last === 1 && lastTwo !== 11) return `${months} mesec`;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) {
    return `${months} meseca`;
  }
  return `${months} meseci`;
}

const FUEL_TYPE_LABELS: Record<string, string> = {
  petrol: "Benzin",
  diesel: "Dizel",
  electric: "Električni",
  hybrid: "Hibrid",
};

/** Vrsta goriva iz baze (`petrol`) na srpskom. */
export function formatFuelType(fuelType: string): string {
  return FUEL_TYPE_LABELS[fuelType] ?? fuelType;
}

/** Karoserija vozila iz baze (`wagon`) na srpskom. */
export const BODY_TYPE_LABELS: Record<CarBody, string> = {
  hatchback: "Hečbek",
  sedan: "Limuzina",
  wagon: "Karavan",
  suv: "SUV",
  coupe: "Kupe",
  minivan: "Monovolumen",
  pickup: "Pikap",
  van: "Kombi",
};

export const ASSET_CLASS_LABELS: Record<string, string> = {
  EQUITY: "Akcije",
  FIXED_INCOME: "Obveznice",
  COMMODITY: "Robe",
  CASH: "Gotovina",
  CRYPTO: "Kripto",
};

/** Klasa imovine iz baze (`EQUITY`) na srpskom. */
export function formatAssetClass(assetClass: string): string {
  return ASSET_CLASS_LABELS[assetClass] ?? assetClass;
}

/** Decimalni broj: `-0,06`. */
export function formatNumber(value: NumericInput): string {
  const number = toFiniteNumber(value);
  if (number === null) return EMPTY;
  return number.toLocaleString("sr-RS", { maximumFractionDigits: 2 });
}

/** Datum: `27. 12. 2026.` */
export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("sr-Latn-RS");
}

/** Datum i vreme: `27. 12. 2026. 14:05` */
export function formatDateTime(value: string): string {
  const time = new Date(value).toLocaleTimeString("sr-Latn-RS", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${formatDate(value)} ${time}`;
}
