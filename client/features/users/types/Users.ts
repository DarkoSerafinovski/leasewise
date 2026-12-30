export type UserRole = "individual" | "business" | "partner" | "salon";

export interface IndividualProfile {
  user_id: string;
  first_name: string;
  last_name: string;
  employment_status: string;
  employment_start_date: string | null;
  is_permanently_employed: boolean | null;
  monthly_net_income: string;
  external_monthly_debt: string;
  savings: string | null;
  credit_limits: string;
}

export interface BusinessProfile {
  user_id: string;
  company_name: string;
  pib: string;
  registration_number: string;
  annual_revenue: string;
  ebitda: string;
  net_profit: string | null;
  external_monthly_debt: string;
  savings: string | null;
  credit_limits: string;
  is_tax_payer: boolean;
  founded_date: string;
}

export interface DocumentType {
  id: number;
  name: string;
  code: string;
  is_mandatory: boolean;
  proves_income: boolean;
}

export interface UserDocument {
  id: string;
  user_id: string;
  doc_type_id: number;
  file_url: string;
  original_name?: string | null;
  status: string;
  rejection_reason: string | null;
  uploaded_at: string;
  type?: DocumentType;
}

export interface RiskTolerance {
  id: number;
  name: string;
  max_risk_score: number;
  description: string;
}

export interface ExperienceLevel {
  id: number;
  name: string;
  access_level: number;
}

export interface InvestmentProfile {
  id: string;
  user_id: string;
  risk_tolerance_id: number;
  risk_tolerance?: RiskTolerance;
  experience_level_id: number;
  experience_level?: ExperienceLevel;
  last_test_date: string;
}

export interface User {
  id: string;
  created_at: string;
  updated_at: string;
  email: string;
  auth_method: string;
  role: UserRole;
  isActive: boolean;
  individualProfile: IndividualProfile | null;
  businessProfile: BusinessProfile | null;
}

export interface UserDetail extends User {
  /** Kuća partnera. */
  provider: { id: string; name: string } | null;
  salonPage: { salon_name: string } | null;
  documents: UserDocument[];
  investmentProfile: InvestmentProfile | null;
}

export interface UsersResponseMeta {
  total: number;
  page: number;
  lastPage: number;
}

export interface UsersResponse {
  data: User[];
  meta: UsersResponseMeta;
}

export interface UsersFilterParams {
  email?: string;
  role?: UserRole;
  isActive?: boolean;
  first_name?: string;
  last_name?: string;
  employment_status?: string;
  is_permanently_employed?: boolean;
  min_monthly_income?: number;
  max_monthly_income?: number;
  company_name?: string;
  is_tax_payer?: boolean;
  min_annual_revenue?: number;
  max_annual_revenue?: number;
  min_ebitda?: number;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
  page?: number;
  per_page?: number;
}
