export interface ProviderDetails {
  id: string;
  name: string;
  logo_url?: string;
  website?: string;
}

export enum ProductType {
  CASH_LOAN = "CASH_LOAN",
  FINANCIAL_LEASE = "FINANCIAL_LEASE",
  OPERATING_LEASE = "OPERATING_LEASE",
  MORTGAGE = "MORTGAGE",
}

export enum AssetType {
  VEHICLE = "vehicle",
  PROPERTY = "property",
}

export interface IndexRateRef {
  id: string;
  name: string;
  current_value: number | string;
  last_updated: string;
}

export interface ProductConditions {
  id: string;
  product_id: string;
  nominal_interest_rate: number;
  is_variable: boolean;
  index_rate_id: string | null;
  index_rate_ref?: IndexRateRef | null;
  margin?: number;
  min_down_payment_pct: number;
  max_tenure_months: number;
  effective_interest_rate: number;
  processing_fee_pct?: number;
  residual_value_pct?: number;
}

export interface TaxRules {
  id: string;
  product_id: string;
  vat_deductible_pct: number;
  expense_recognition_pct: number;
  depreciation_acceleration_allowed: boolean;
  is_off_balance_sheet: boolean;
}

export interface EligibilityRule {
  id: string;
  asset_type: AssetType;
  min_asset_value?: number;
  max_asset_value?: number;
  max_asset_age?: number;
  is_allowed: boolean;
}

export interface FinancialProductDetails {
  id: string;
  provider_id: string;
  provider: ProviderDetails;
  product_type: ProductType;
  max_dti_allowed: number;
  currency: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  conditions: ProductConditions;
  tax_rules: TaxRules;
  eligibility_rules: EligibilityRule[];
}

export interface CreateFullProductDto {
  providerId: string;
  product_type: ProductType;
  max_dti_allowed: number;
  currency: string;
  conditions: {
    nominal_interest_rate: number;
    is_variable: boolean;
    index_rate_id?: string | null;
    margin?: number;
    min_down_payment_pct: number;
    max_tenure_months: number;
    effective_interest_rate: number;
    processing_fee_pct?: number;
    residual_value_pct?: number;
  } & Partial<ProductConditions>;
  eligibility: Array<{
    asset_type: AssetType;
    min_asset_value?: number;
    max_asset_value?: number;
    max_asset_age?: number;
    is_allowed: boolean;
  }>;
  taxRules: {
    vat_deductible_pct: number;
    expense_recognition_pct: number;
    depreciation_acceleration_allowed: boolean;
    is_off_balance_sheet: boolean;
  } & Partial<TaxRules>;
}

export interface UpdateFullProductDto {
  providerId?: string;
  product_type?: string;
  max_dti_allowed?: number;
  currency?: string;
  conditions?: {
    nominal_interest_rate?: number;
    is_variable?: boolean;
    index_rate_id?: string | null;
    margin?: number;
    min_down_payment_pct?: number;
    max_tenure_months?: number;
    effective_interest_rate?: number;
    processing_fee_pct?: number;
    residual_value_pct?: number;
  };
  eligibility?: Array<{
    asset_type?: AssetType;
    min_asset_value?: number;
    max_asset_value?: number;
    max_asset_age?: number;
    is_allowed?: boolean;
  }>;
  taxRules?: {
    vat_deductible_pct?: number;
    expense_recognition_pct?: number;
    depreciation_acceleration_allowed?: boolean;
    is_off_balance_sheet?: boolean;
  };
}
