export interface IndividualProfile {
  user_id: string;
  first_name: string;
  last_name: string;
  jmbg: string;
  employment_status: string;
  employment_start_date: string | null;
  is_permanently_employed: boolean | null;
  monthly_net_income: number;
  external_monthly_debt: number;
}

export interface BusinessProfile {
  user_id: string;
  company_name: string;
  pib: string;
  registration_number: string;
  annual_revenue: number;
  ebitda: number;
  external_monthly_debt: number;
  is_tax_payer: boolean;
  founded_date: string;
}

export interface UserProfileResponse {
  id: string;
  email: string;
  role: "individual" | "business";
  isActive: boolean;
  individualProfile?: IndividualProfile;
  businessProfile?: BusinessProfile;
}

export interface UpdateIndividualDto {
  employment_status: string;
  employment_start_date?: Date | null;
  is_permanently_employed?: boolean | null;
  monthly_net_income: number;
  external_monthly_debt: number;
}

export interface UpdateBusinessDto {
  annual_revenue?: number;
  ebitda?: number;
  external_monthly_debt?: number;
  is_tax_payer?: boolean;
}
