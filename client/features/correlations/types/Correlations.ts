import { MarketInstrumentResponse } from "@/features/market-instruments/types/Investments";

export interface CreateCorrelationDto {
  instrument_a_id: string;
  instrument_b_id: string;
  correlation_coefficient: number;
}

/** Prazna vrednost znači da filter nije izabran. */
export interface CorrelationFilters {
  instrumentId: string;
  otherInstrumentId: string;
  sort: string;
}

export interface MarketCorrelationResponse {
  id: string;

  correlation_coefficient: number;
  last_calculated: string;

  instrument_a: Pick<MarketInstrumentResponse, "id" | "ticker" | "name">;
  instrument_b: Pick<MarketInstrumentResponse, "id" | "ticker" | "name">;
}

export interface CorrelationsResponse {
  data: MarketCorrelationResponse[];
  total: number;
  page: number;
  lastPage: number;
}
