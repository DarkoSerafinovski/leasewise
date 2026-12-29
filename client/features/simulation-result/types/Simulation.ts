import type { SimulationInsights } from "./SimulationInsights";

export enum SimulationTypeEnum {
  FINANCED = "financed",
  SELF_FUNDING = "self_funding",
}

export interface SelfFundingDetails {
  bufferMonths: number;
  bufferValue: number;
  isFullySelfSustained: boolean;
  depletedMonth: number | null;
}

export interface SimulationResultData extends SimulationInsights {
  assetPrice: number;
  monthlyPayment: number;
  totalDownPayment: number;
  totalInstallmentsPaid: number;
  totalInterest: number;
  totalPaidToBank: number;
  totalOutOfPocket: number;

  totalFromInvestments: number;
  initialPortfolioValue: number;
  finalPortfolioValue: number;
  portfolioProfit: number;
  installmentsOpportunityCost?: number;
  grossBenefit?: number;
  netBenefit: number;

  message: string;

  selfFunding?: SelfFundingDetails;
}

export interface CreateSimulationDto {
  assetId: string;
  financialProductId: string;
  portfolioId: string;
  downPaymentPercentage: number;
  loanTermMonths: number;
  bufferMonths?: number;
  /** Provizija na kupovinu i prodaju ulaganja, u procentima. */
  transactionFeePct?: number;
  /** Samo za firme: godišnji prinos posla u procentima, pre poreza. */
  businessReturnPct?: number;
  /** Samo za firme: zarada vozila posle goriva i plate vozača. */
  vehicleMonthlyIncome?: number;
  simulationType: SimulationTypeEnum;
  /** Monte Carlo i stres testovi, samo za self-funding. */
  includeRiskAnalysis?: boolean;
}

export interface SimulationItemResponse {
  id: string;
  user_id: string;
  asset_id: string;
  asset: Asset;
  financial_product_id: string;
  product: FinancialProduct;
  portfolio_id: string;
  portfolio: Portfolio;
  down_payment_pct: string;
  loanTermMonths: number;
  simulationType: "financed" | "self_funding";
  result: SimulationInsights & {
    id: string;
    simulationId: string;
    assetPrice: string;
    monthlyPayment: string;
    totalDownPayment: string;
    totalInstallmentsPaid: string;
    totalInterest: string;
    totalPaidToBank: string;
    totalOutOfPocket: string;
    totalFromInvestments: string;
    initialPortfolioValue: string;
    finalPortfolioValue: string;
    portfolioProfit: string;
    netBenefit: string;
    message: string;
  };
  selfFundingProgram: {
    id: string;
    simulationId: string;
    bufferMonths: number;
    bufferValue: string;
    isFullySelfSustained: boolean;
    depletedMonth: number | null;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SimulationsListResponse {
  data: SimulationItemResponse[];
  meta: PaginationMeta;
}

export interface Asset {
  id: string;
  name: string;
  base_price: string;
  currency: string;
  asset_type: string;
  market_category_id: number;
}

export interface FinancialProduct {
  id: string;
  provider_id: string;
  product_type: string;
  max_dti_allowed: string;
  currency: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Portfolio {
  id: string;
  name: string;
  is_active: boolean;
  currency: string;
  user_id: string;
}
