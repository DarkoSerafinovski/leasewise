export type FuelType = "petrol" | "diesel" | "hybrid" | "electric";

export type PaymentOptionKey =
  "cash" | "loan" | "financial_lease" | "operating_lease";

/** Troškovi koje server procenjuje ako ih korisnik ne unese. */
export interface VehicleCostAssumptions {
  consumptionPer100Km: number;
  energyPrice: number;
  annualMaintenance: number;
  annualTires: number;
  annualRegistration: number;
  annualKasko: number;
  residualValue: number;
  loanRatePct: number;
  financialLeaseRatePct: number;
  processingFeePct: number;
}

export interface VehicleCostRequest extends Partial<VehicleCostAssumptions> {
  price: number;
  vehicleAgeYears: number;
  fuelType: FuelType;
  annualKm: number;
  months: number;
  downPaymentPct: number;
  operatingLeaseMonthly?: number;
  operatingLeaseDownPayment?: number;
  operatingLeaseIncludesServices?: boolean;
  /** Uz očekivani prinos server računa i `selfFunding`. */
  investmentReturnPct?: number;
}

/** Self-funding uz finansijski lizing i stalan prinos. */
export interface SelfFundingPreview {
  financedAmount: number;
  totalInterest: number;
  portfolioEarnings: number;
  finalPortfolioValue: number;
  depletedMonth: number | null;
  shortfall: number;
  advantageVsCash: number;
}

export interface PaymentOption {
  key: PaymentOptionKey;
  keepsVehicle: boolean;
  upfront: number;
  monthlyPayment: number;
  monthlyOutflow: number;
  residualValue: number;
  totalCost: number;
  costPerMonth: number;
  costPerKm: number;
  breakEvenReturnPct: number | null;
}

export interface VehicleCostResult {
  assumptions: VehicleCostAssumptions;
  monthlyBreakdown: {
    depreciation: number;
    energy: number;
    maintenance: number;
    tires: number;
    registration: number;
    kasko: number;
  };
  totalKm: number;
  options: PaymentOption[];
  cheapestOption: PaymentOptionKey;
  operatingLeaseUnavailableReason: string | null;
  selfFunding?: SelfFundingPreview;
}
