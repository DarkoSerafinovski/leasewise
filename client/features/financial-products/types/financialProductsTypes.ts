export interface FinancialProductSummary {
  id: string;
  product_type: string;
  currency: string;
  is_active: boolean;
  created_at: string;
  provider: {
    id: string;
    name: string;
    logo_url: string;
  };
  conditions: {
    id: string;
    nominal_interest_rate: string;
    is_variable?: boolean;
    index_rate_ref?: { current_value: string } | null;
    effective_interest_rate: string;
    max_tenure_months: number;
    min_down_payment_pct: string;
  };
  eligibility_rules: Array<{
    id: string;
    asset_type: string;
    is_allowed: boolean;
  }>;
}

export interface AdminProductFilters {
  product_type?: string;
  is_active?: boolean;
  asset_type?: string;
  provider_id?: string;
}

export interface ApiErrorResponse {
  response?: {
    data?: {
      message?: string;
    };
  };
}
