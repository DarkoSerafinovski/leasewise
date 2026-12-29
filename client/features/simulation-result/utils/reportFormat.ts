import { formatAssetClass, formatMoney } from "@/lib/format";

/**
 * Rečenice sa backenda usklađene sa ostatkom ekrana: `1234.50` postaje
 * `1.234,5`, a kodovi klasa imovine dobijaju srpske nazive.
 */
export function localizeText(text: string): string {
  return text
    .replace(/\d+\.\d{1,2}(?!\.?\d)/g, (match) =>
      Number(match).toLocaleString("sr-RS", { maximumFractionDigits: 2 }),
    )
    .replace(/\b(EQUITY|FIXED_INCOME|COMMODITY|CASH|CRYPTO)\b/g, (code) =>
      formatAssetClass(code).toLowerCase(),
    );
}

/** Iznos koji se oduzima: `−1.200 €`. */
export function formatDeduction(value: number | null): string {
  return value === null
    ? "-"
    : value === 0
      ? formatMoney(0)
      : `−${formatMoney(value)}`;
}
