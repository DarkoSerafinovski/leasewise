import { UserRole } from "@/context/AuthContext";

interface UserPayloadData {
  email: string;
  password_hash: string;
  role: UserRole.INDIVIDUAL | UserRole.BUSINESS;
}

export type EmploymentStatus = "employed" | "self_employed" | "unemployed";

export interface IndividualProfile {
  first_name: string;
  last_name: string;
  employment_status: EmploymentStatus;
  employment_start_date: string;
  is_permanently_employed: boolean;
  monthly_net_income: number;
  external_monthly_debt: number;
}

export interface BusinessProfile {
  company_name: string;
  pib: string;
  registration_number: string;
  annual_revenue: number;
  ebitda: number;
  is_tax_payer: boolean;
  founded_date: string;
  external_monthly_debt: number;
}

/** Google nalog umesto emaila i lozinke. */
export interface GoogleAccount {
  email: string;
  firstName: string;
  lastName: string;
}

export interface IndividualRegisterPayload {
  user: UserPayloadData & { role: UserRole.INDIVIDUAL };
  profile: IndividualProfile;
}

export interface BusinessRegisterPayload {
  user: UserPayloadData & { role: UserRole.BUSINESS };
  profile: BusinessProfile;
}

export interface RegisterFormData {
  email: string;
  password: string;
  confirmPassword?: string;
  role: UserRole;

  first_name: string;
  last_name: string;
  employment_status: EmploymentStatus;
  employment_start_date: string;
  is_permanently_employed: boolean;
  monthly_net_income: number;

  company_name: string;
  pib: string;
  registration_number: string;
  annual_revenue: number;
  ebitda: number;
  is_tax_payer: boolean;
  founded_date: string;

  external_monthly_debt: number;
}
