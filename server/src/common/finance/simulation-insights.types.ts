import type { BusinessCase } from './business-case';
import type { CrisisTest } from './crisis-test';
import type { SuitabilityAssessment } from './suitability';
import type { ScenarioKey, ScenarioTco } from './tco';
import type { TaxSavings } from './tax-shield';
import type { MonteCarloSummary } from './monte-carlo';
import type { StressTestReport } from './stress-test';

/**
 * Oblik novih polja rezultata simulacije (Korak 2A): `tco`, `taxShield` i
 * `suitability`. Ista struktura se vraća iz `POST /simulations/financed|self-funding`
 * i čuva u `simulation_results` (jsonb).
 */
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
  /** Operativni lizing: vozilo se na kraju vraća. Starije simulacije nemaju polje. */
  vehicleReturned?: boolean;
  scenarios: Partial<Record<ScenarioKey, ScenarioTco>>;
  cheapestScenario: ScenarioKey;
  notes: string[];
}

export interface SimulationTaxShield {
  applicable: boolean;
  reason?: string;
  isVatPayer: boolean;
  corporateTaxRatePct?: number;
  vatDeductiblePct?: number;
  expenseRecognitionPct?: number;
  /** `false`: uštede sadrže samo trošak finansiranja, bez pada vrednosti vozila. */
  vehicleValueIncluded?: boolean;
  /** Ušteda poreza za ceo rok pri kupovini za keš, odnosno uz finansiranje. */
  cash?: TaxSavings;
  financed?: TaxSavings;
  /** Razlika prema kešu; jedini iznos koji finansiranje stvarno donosi. */
  savingsVsCash?: number;
  financingCost?: number;
  financingCostAfterTax?: number;
  annualRatePct?: number;
  afterTaxRatePct?: number;
  isOffBalanceSheet?: boolean;
  depreciationAccelerationAllowed?: boolean;
}

export interface SimulationInsights {
  tco: SimulationTco;
  /** null za fizička lica; za pravna lica objekat (uz `applicable: false` ako proizvod nema pravila). */
  taxShield: SimulationTaxShield | null;
  suitability: SuitabilityAssessment;
  /** null za fizička lica. */
  businessCase: BusinessCase | null;
  crisisTest: CrisisTest;
}

/**
 * Analiza rizika self-fundinga (Korak 2B): Monte Carlo i stres testovi.
 * Vraća se samo kada se zatraži (`includeRiskAnalysis: true`) za self-funding.
 */
export interface SimulationRiskAnalysis {
  monteCarlo: MonteCarloSummary;
  stressTests: StressTestReport;
}
