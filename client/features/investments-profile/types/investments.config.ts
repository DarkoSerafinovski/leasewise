export const AVAILABLE_ASSET_CLASSES = [
  "Akcije",
  "Obveznice",
  "Kriptovalute",
  "Nekretnine",
  "Investiciono Zlato i Plemeniti Metali",
  "ETF-ovi i Indeksni Fondovi",
  "Komercijalna Vozila i Vozni Park",
  "IT & Tehnološka Oprema",
  "Energenti i Sirovine",
  "Privatni Kapital (Private Equity)",
] as const;

export type AssetClass = (typeof AVAILABLE_ASSET_CLASSES)[number];
