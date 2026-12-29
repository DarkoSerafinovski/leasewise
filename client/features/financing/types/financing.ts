export type TrackedType = "CASH_LOAN" | "FINANCIAL_LEASE";

export interface Financing {
  id: string;
  name: string;
  productType: TrackedType;
  emailAlerts: boolean;
  enteredAt: string;
  /** Samo kod promenljive kamate. */
  index: {
    id: string;
    name: string;
    value: number;
    valueAtEntry: number;
    /** `GGGG-MM`, kada je stopa preuzeta sa ECB-a. */
    sourcePeriod: string | null;
  } | null;
  annualRatePct: number;
  /** `null` kada je sve otplaćeno. */
  current: {
    monthsLeft: number;
    remainingDebt: number;
    monthlyPayment: number;
    interestLeft: number;
    exitFee: number;
  } | null;
  limitRatePct: number | null;
  best: {
    productId: string;
    providerName: string;
    annualRatePct: number;
    isVariable: boolean;
    monthlyPayment: number;
    newLoanFee: number;
    saving: number;
    isWorthwhile: boolean;
  } | null;
}

export interface FinancingDto {
  name: string;
  productType: TrackedType;
  remainingDebt: number;
  monthsLeft: number;
  annualRatePct: number;
  indexRateId: string | null;
  emailAlerts: boolean;
}

/** Početne vrednosti forme; ono što nedostaje korisnik unosi sam. */
export type FinancingDraft = Partial<FinancingDto>;

export interface NotificationList {
  unread: number;
  items: Array<{
    id: string;
    financingId: string;
    type: "refinancing" | "rate_change";
    title: string;
    body: string;
    createdAt: string;
    isRead: boolean;
  }>;
}
