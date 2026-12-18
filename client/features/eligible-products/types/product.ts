export interface GetEligibleProductsFilterDto {
  productType?: string;
  currency?: string;
  providerId?: string;
  maxDownPaymentPct?: number;
  maxTenureMonths?: number;
}

export type EligibleProductFilterValue =
  | GetEligibleProductsFilterDto[keyof GetEligibleProductsFilterDto]
  | undefined;
