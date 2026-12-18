export interface PortfolioCompositionDto {
  instrument_id: string;
  allocation_pct: number;
}

export interface CreateInvestmentPortfolioDto {
  name: string;
  compositions?: PortfolioCompositionDto[];
}

export interface PortfolioCompositionResponse {
  id: string;
  portfolio_id: string;
  instrument_id: string;
  allocation_pct: number;
  instrument?: {
    id: string;
    ticker: string;
    name: string;
  };
}

export interface InvestmentPortfolioResponse {
  id: string;
  user_id: string;
  name: string;
  is_active: boolean;
  compositions?: PortfolioCompositionResponse[];
  created_at?: string;
  updated_at?: string;
}
