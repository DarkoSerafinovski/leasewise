export interface InstrumentYieldDto {
  avg_yield_5y: number;
  avg_yield_10y: number;
  avg_yield_20y: number;
  standard_deviation: number;
  worst_year_drawdown: number;
}

export interface CreateFullInstrumentDto {
  ticker: string;
  name: string;
  asset_class: "EQUITY" | "FIXED_INCOME" | "COMMODITY" | "CASH" | "CRYPTO";
  expense_ratio_pct: number;
  yields?: InstrumentYieldDto;
}

export interface MarketInstrumentResponse extends CreateFullInstrumentDto {
  id: string;
  yields?: InstrumentYieldDto & { id: string; last_updated: string };
}
