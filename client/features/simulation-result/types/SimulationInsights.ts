import type {
  DebtFixes,
  Readiness,
} from "@/features/eligible-products/types/product";

/**
 * Dodatne analize simulacije, isti oblik kao na backendu
 * (`server/src/common/finance/simulation-insights.types.ts`).
 * Starije sačuvane simulacije ih nemaju, pa su svuda opcione.
 */
export type ScenarioKey = "cash" | "financed" | "self_funding";

export interface ScenarioTco {
  acquisitionCost: number;
  processingFee: number;
  operatingCosts: number;
  residualValue: number | null;
  totalCostOfOwnership: number;
  economicCost: number;
}

export interface SimulationTco {
  horizonMonths: number;
  monthlyInsurance: number;
  monthlyMaintenance: number;
  monthlyPropertyTax: number;
  monthlyHoldingCost: number;
  totalOperatingCosts: number;
  residualValue: number | null;
  residualValuePct: number | null;
  depreciation: number | null;
  valuationCategory: string | null;
  processingFee: number;
  /** Operativni lizing: vozilo se na kraju vraća. */
  vehicleReturned?: boolean;
  scenarios: Partial<Record<ScenarioKey, ScenarioTco>>;
  cheapestScenario: ScenarioKey;
  notes: string[];
}

export interface TaxSavings {
  vat: number;
  incomeTax: number;
  total: number;
}

interface TaxShieldFigures {
  applicable: true;
  isVatPayer: boolean;
  corporateTaxRatePct: number;
  vatDeductiblePct: number;
  expenseRecognitionPct: number;
  /** `false`: uštede sadrže samo trošak finansiranja, bez pada vrednosti vozila. */
  vehicleValueIncluded: boolean;
  cash: TaxSavings;
  financed: TaxSavings;
  /** Koliko finansiranje štedi više poreza od keša. */
  savingsVsCash: number;
  financingCost: number;
  financingCostAfterTax: number;
  annualRatePct: number;
  afterTaxRatePct: number;
}

export type SimulationTaxShield =
  | TaxShieldFigures
  | { applicable: false; reason?: string; isVatPayer: boolean };

export type SuitabilityStatus =
  "ok" | "warning" | "not_recommended" | "unknown";

export interface SuitabilityAssessment {
  status: SuitabilityStatus;
  credit: {
    projectedDtiPct: number | null;
    maxDtiAllowedPct: number;
    withinLimit: boolean | null;
    maxAffordableInstallment: number | null;
    existingMonthlyDebt: number;
    /** Samo za firme; starije simulacije ga nemaju. */
    dscr?: number | null;
    minDscr?: number | null;
    /** Starije simulacije ga nemaju. */
    fixes?: DebtFixes | null;
  };
  investment: {
    profile: { riskToleranceName: string; maxRiskScore: number } | null;
    portfolioRiskScore: number | null;
    riskWithinTolerance: boolean | null;
  };
  warnings: string[];
  /** Starije simulacije ga nemaju. */
  readiness?: Readiness | null;
}

export interface Distribution {
  p10: number;
  p50: number;
  p90: number;
  mean: number;
}

export interface MonteCarloSummary {
  mode: "correlated" | "partial_correlation" | "independent" | "deterministic";
  iterations: number;
  horizonMonths: number;
  expectedAnnualReturnPct: number;
  annualVolatilityPct: number;
  successProbabilityPct: number;
  medianDepletionMonth: number | null;
  finalPortfolioValue: Distribution;
  /** Doplata iz džepa: ovde je p90 nepovoljan ishod. */
  totalShortfall: Distribution;
  netBenefit: Distribution;
  notes: string[];
}

export type StressSeverity = "ok" | "warning" | "critical";

export interface StressScenarioResult {
  key: string;
  label: string;
  severity: StressSeverity;
  summary: string;
  notes: string[];
}

export interface SimulationRiskAnalysis {
  monteCarlo: MonteCarloSummary;
  stressTests: { scenarios: StressScenarioResult[] };
}

/** Porez i provizija na ulaganja, za ceo rok. */
export interface InvestmentCosts {
  taxPct: number;
  transactionFeePct: number;
  grossProfit: number;
  tax: number;
  fees: number;
  netProfit: number;
}

/** Stanje na kraju meseca (0 = početak). */
export interface WealthTimelinePoint {
  month: number;
  /** Tržišna vrednost, pre poreza i provizije na prodaju. */
  portfolioValue: number;
  /** Posle poreza i provizije, da se tog meseca sve prodalo. */
  saleValue: number;
  cashReserve: number;
  installmentsPaid: number;
  outOfPocket: number;
  taxAndFees: number;
  /** Procenjena vrednost vozila; `null` kada nije poznata. */
  vehicleValue: number | null;
  /** Novac kupca za keš, koji ulaže isto što vi dajete iz džepa. */
  cashBuyerMoney: number;
  /** Vaša ulaganja i rezerva. */
  financedMoney: number;
  /** Kod zakupa 0. */
  remainingDebt: number;
}

export type FinancingWay =
  "cash" | "loan" | "financial_lease" | "operating_lease";

export interface ComparedWay {
  way: FinancingWay;
  isChosen: boolean;
  productId: string | null;
  providerName: string | null;
  annualRatePct: number | null;
  isVariable: boolean;
  /** Učešće i obrada, a kod keša cela cena. */
  upfront: number;
  monthlyPayment: number;
  totalInterest: number;
  vehicleReturned: boolean;
  depletedMonth: number | null;
  /** Samo za firme. */
  taxSavingsVsCash: number | null;
  vehicleAtEnd: number;
  moneyAtEnd: number;
  totalAtEnd: number;
  advantageVsCash: number;
}

/** Isto vozilo, učešće i rok na sve načine, od najboljeg krajnjeg stanja. */
export interface FinancingComparison {
  months: number;
  ways: ComparedWay[];
  unavailable: Array<{ way: FinancingWay; reason: string }>;
}

/** Ista ponuda uz drugo učešće ili rok. */
export interface PlanVariant {
  downPaymentPct: number;
  months: number;
  isChosen: boolean;
  upfront: number;
  monthlyPayment: number;
  totalInterest: number;
  invested: number;
  advantageVsCash: number;
  /** Uz upola manji prinos od očekivanog. */
  cautiousAdvantageVsCash: number;
  /** Samo kod self-fundinga. */
  successProbabilityPct: number | null;
}

export interface Recommendations {
  expectedReturnPct: number;
  cautiousReturnPct: number;
  /** `null`: nije dostižan ni uz 50% godišnje, ili rate plaća korisnik. */
  requiredReturn: {
    beatCashPct: number | null;
    payInstallmentsPct: number | null;
  };
  downPayments: PlanVariant[];
  terms: { comparedAtMonth: number | null; variants: PlanVariant[] };
  /** Samo kada self-funding nije dovoljno siguran. */
  remedies: {
    targetSuccessPct: number;
    currentSuccessPct: number;
    extraCapital: number | null;
    monthlyContribution: number | null;
    maxAnnualRatePct: number | null;
  } | null;
}

export interface SimulationInsights {
  /** Kao i `comparison`, za svež rezultat stiže posebno. */
  recommendations?: Recommendations | null;
  /** Samo uz sačuvane simulacije; za svež rezultat stiže posebno. */
  comparison?: FinancingComparison | null;
  /** Nema ga kod simulacija računatih pre uvođenja poreza i provizije. */
  investmentCosts?: InvestmentCosts | null;
  investmentTimeline?: WealthTimelinePoint[] | null;
  tco?: SimulationTco | null;
  taxShield?: SimulationTaxShield | null;
  suitability?: SuitabilityAssessment | null;
  riskAnalysis?: SimulationRiskAnalysis | null;
}
