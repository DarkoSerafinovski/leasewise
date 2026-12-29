export type EmploymentStatus = "employed" | "self_employed" | "unemployed";

/** Iznosi iz baze stižu kao tekst, pa se pre slanja pretvaraju u broj. */
export interface IndividualProfile {
  user_id: string;
  first_name: string;
  last_name: string;
  employment_status: EmploymentStatus;
  employment_start_date: string | null;
  is_permanently_employed: boolean | null;
  monthly_net_income: number;
  external_monthly_debt: number;
  /** `null` kada nije uneta. */
  savings: number | null;
  /** Zbir odobrenih limita na karticama i minusa. */
  credit_limits: number;
}

export interface BusinessProfile {
  user_id: string;
  company_name: string;
  pib: string;
  registration_number: string;
  annual_revenue: number;
  ebitda: number;
  external_monthly_debt: number;
  net_profit: number | null;
  savings: number | null;
  credit_limits: number;
  is_tax_payer: boolean;
  founded_date: string;
}

export interface UserProfileResponse {
  id: string;
  email: string;
  /** `null` dok korisnik ne otvori link iz emaila. */
  email_confirmed_at: string | null;
  role: "individual" | "business";
  isActive: boolean;
  /** Procenat prihoda koji već ide na rate; null kada prihod nije poznat. */
  debtRatioPct: number | null;
  /** Koliko puta zarada firme pokriva postojeće obaveze; `null` kada ih nema. */
  dscr: number | null;
  /** Deo limita kartica i minusa koji se računa kao mesečna obaveza. */
  creditLimitsMonthly: number;
  /** Kod firmi zarada posle poreza, mesečno; `null` kada nije poznat. */
  monthlyIncome: number | null;
  /** Rate i deo limita, mesečno. */
  monthlyObligations: number;
  /** Administrator je uporedio ovaj iznos sa dokumentom. */
  incomeVerified: boolean;
  /** `false` za nalog otvoren preko Google-a, dok ne postavi lozinku. */
  hasPassword: boolean;
  individualProfile?: IndividualProfile;
  businessProfile?: BusinessProfile;
}

export interface UpdateIndividualDto {
  employment_status: EmploymentStatus;
  /** `YYYY-MM-DD` */
  employment_start_date: string | null;
  is_permanently_employed: boolean;
  monthly_net_income: number;
  external_monthly_debt: number;
  savings: number | null;
  credit_limits: number;
}

export interface UpdateBusinessDto {
  annual_revenue: number;
  ebitda: number;
  external_monthly_debt: number;
  net_profit: number | null;
  savings: number | null;
  credit_limits: number;
  is_tax_payer: boolean;
}
