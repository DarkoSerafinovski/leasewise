import type { FinancialProductSummary } from "@/features/financial-products/types/financialProductsTypes";

export interface EligibleProductFilters {
  productType?: string;
  providerId?: string;
}

/** Uslovi za koje se računa rata svake ponude. */
export interface OfferTerms {
  downPaymentPct: number;
  tenureMonths: number;
}

export interface TermsFix {
  downPaymentPct: number;
  months: number;
  monthlyPayment: number;
  downPayment: number;
  /** Razlika u ukupnoj kamati prema izabranim uslovima. */
  interestChange: number;
}

/** Šta spušta zaduženost; isti oblik kao `debt-fixes.ts` na serveru. */
export interface DebtFixes {
  targetDtiPct: number;
  downPayment: TermsFix | null;
  term: TermsFix | null;
  both: TermsFix | null;
  debtToClose: number | null;
  maxVehiclePrice: number | null;
}

export type ReadinessGrade = "A" | "B" | "C" | "D";

export interface ReadinessAdvice {
  text: string;
  /** Ocena stavke i ukupna ocena posle saveta; `null` kada se ne znaju. */
  itemGrade: ReadinessGrade | null;
  overall: ReadinessGrade | null;
  terms: OfferTerms | null;
}

/** Ocena spremnosti za zahtev; isti oblik kao `readiness.ts` na serveru. */
export interface Readiness {
  overall: ReadinessGrade;
  isPartial: boolean;
  /** Ne postoji uz starije simulacije. */
  incomeVerified?: boolean;
  items: {
    key: string;
    title: string;
    /** `null` kada podatak nije unet. */
    grade: ReadinessGrade | null;
    fact: string;
    advice: ReadinessAdvice | null;
  }[];
  lowerRate: {
    points: number;
    monthlyPayment: number;
    totalSaving: number;
  } | null;
}

/** Procena za prijavljenog korisnika; `null` kada nema unet prihod. */
export interface ProductSuitability {
  assumedDownPaymentPct: number;
  assumedTenureMonths: number;
  estimatedMonthlyPayment: number;
  maxDtiAllowedPct: number;
  withinDtiLimit: boolean | null;
  projectedDtiPct: number | null;
  /** `caution`: u granici ponude, ali iznad udela koji savetujemo. */
  debtZone: "ok" | "caution" | "over" | null;
  cautionDtiPct: number;
  /** Samo za firme: koliko puta zarada pokriva sve rate, i koliko treba. */
  dscr: number | null;
  minDscr: number | null;
  debtFixes: DebtFixes | null;
  readiness: Readiness | null;
}

export interface EligibleProduct extends FinancialProductSummary {
  suitability: ProductSuitability | null;
}
