import { MarketInstrumentResponse } from "../../../app/(leasewise)/admin/investments/_investments_features/types/Investments";

export interface CreateCorrelationDto {
  instrument_a_id: string;
  instrument_b_id: string;
  correlation_coefficient: number;
}

export interface MarketCorrelationResponse {
  id: string;

  correlation_coefficient: number;
  last_calculated: string;

  instrument_a: MarketInstrumentResponse;
  instrument_b: MarketInstrumentResponse;
}
