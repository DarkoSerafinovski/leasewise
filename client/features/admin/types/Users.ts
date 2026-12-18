export interface UserProfile {
  id: string;
  email: string;
  role: string;
  isActive: boolean;
  created_at: string;
  individualProfile?: {
    first_name: string;
    last_name: string;
    jmbg: string;
    monthly_net_income: string;
  } | null;
  businessProfile?: {
    company_name: string;
    pib: string;
    annual_revenue: string;
  } | null;
}

export interface UsersResponse {
  data: UserProfile[];
  meta: {
    total: number;
    page: number;
    lastPage: number;
  };
}
