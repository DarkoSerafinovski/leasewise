import type { SimilarVehicle } from "@/features/vehicle-calculator/types/similar-vehicle";

/** Granice su iste kao u `FindAffordableVehiclesDto`. */
export interface Budget {
  savings: number;
  /** Za ratu, servise i osiguranje, bez goriva. */
  monthlyBudget: number;
  months: number;
  annualReturnPct: number;
  includeRental: boolean;
  /** Uz 0 se zaduženost ne proverava. */
  monthlyIncome: number;
  /** Postojeće obaveze mesečno. */
  monthlyDebt: number;
  /** Firmama se gleda pokrivenost rata zaradom. */
  isBusiness: boolean;
}

export type AffordabilityStatus =
  | "self_funded"
  | "with_contribution"
  | "cash_only"
  | "out_of_reach";

export interface AffordablePlan {
  productId: string;
  productType: string;
  providerName: string | null;
  annualRatePct: number;
  vehicleReturned: boolean;
  downPaymentPct: number;
  /** Učešće i obrada. */
  upfront: number;
  monthlyPayment: number;
  invested: number;
  /** Deo rate iz džepa. */
  contribution: number;
}

export interface AffordableVehicle extends SimilarVehicle {
  status: AffordabilityStatus;
  canPayCash: boolean;
  hasKasko: boolean;
  /** Servisi i osiguranje. */
  holdingMonthly: number;
  /** 0 i kada servisi nisu uneti u katalog. */
  maintenanceMonthly: number;
  insuranceMonthly: number;
  /** Okvirno, uz 1.000 km mesečno; ne ulazi u `monthlyFromPocket`. */
  fuelMonthly: number;
  monthlyFromPocket: number | null;
  plan: AffordablePlan | null;
  /** Dovoljno je jedno od dva; `null` kada to samo po sebi ne pomaže. */
  missing: { savings: number | null; monthly: number | null } | null;
  /** Budžet bi bio dovoljan, ali je rata prevelika za prihode. */
  isLimitedByIncome: boolean;
}
