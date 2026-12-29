import type { OfferTerms } from "@/features/eligible-products/types/product";
import type {
  SelfFundingDetails,
  SimulationItemResponse,
  SimulationResultData,
} from "../../types/Simulation";
import type {
  ScenarioKey,
  SimulationInsights,
  WealthTimelinePoint,
} from "../../types/SimulationInsights";

export const SCENARIO_LABELS: Record<ScenarioKey, string> = {
  cash: "Kupovina za keš",
  financed: "Kredit ili lizing",
  self_funding: "Self-funding",
};

/** Decimale iz baze stižu kao string, a iz obračuna kao broj. */
type Amount = number | string;

export interface ReportFigures {
  assetPrice: Amount;
  monthlyPayment: Amount;
  totalDownPayment: Amount;
  totalInstallmentsPaid: Amount;
  totalInterest: Amount;
  totalPaidToBank: Amount;
  totalOutOfPocket: Amount;
  totalFromInvestments: Amount;
  initialPortfolioValue: Amount;
  finalPortfolioValue: Amount;
  portfolioProfit: Amount;
  netBenefit: Amount;
  /** Samo u svežem rezultatu, ne čuva se u bazi. */
  installmentsOpportunityCost?: Amount;
}

/** Šta je simulirano, za veze ka ostalim ponudama. */
export interface SimulatedTerms {
  assetId: string;
  productId: string;
  financing: OfferTerms;
}

export interface ReportData extends SimulationInsights {
  scenario: Exclude<ScenarioKey, "cash">;
  result: ReportFigures;
  selfFunding: SelfFundingDetails | null;
  /** Zakup sačuvan dok se računao kao kredit, pa mu brojevi nisu tačni. */
  isOutdatedRental?: boolean;
  terms?: SimulatedTerms;
}

/** Rezultat odmah posle obračuna. */
export function fromCalculation(result: SimulationResultData): ReportData {
  return {
    scenario: result.selfFunding ? "self_funding" : "financed",
    result,
    selfFunding: result.selfFunding ?? null,
    investmentCosts: result.investmentCosts,
    investmentTimeline: result.investmentTimeline,
    vehicleDebt: result.vehicleDebt,
    earlyRepayment: result.earlyRepayment,
    crisisTest: result.crisisTest,
    tco: result.tco,
    taxShield: result.taxShield,
    suitability: result.suitability,
    riskAnalysis: result.riskAnalysis,
    businessCase: result.businessCase,
  };
}

/** Sačuvana simulacija iz baze. */
export function fromSavedSimulation(
  simulation: SimulationItemResponse,
): ReportData {
  const { result, selfFundingProgram: program } = simulation;
  return {
    scenario: simulation.simulationType,
    isOutdatedRental:
      simulation.product?.product_type === "OPERATING_LEASE" &&
      !result.tco?.vehicleReturned,
    result,
    terms: {
      assetId: simulation.asset_id,
      productId: simulation.financial_product_id,
      financing: {
        downPaymentPct: Number(simulation.down_payment_pct),
        tenureMonths: simulation.loanTermMonths,
      },
    },
    comparison: result.comparison,
    recommendations: result.recommendations,
    selfFunding: program
      ? {
          bufferMonths: program.bufferMonths,
          bufferValue: Number(program.bufferValue),
          isFullySelfSustained: program.isFullySelfSustained,
          depletedMonth: program.depletedMonth,
        }
      : null,
    investmentCosts: result.investmentCosts,
    investmentTimeline: result.investmentTimeline,
    vehicleDebt: result.vehicleDebt,
    earlyRepayment: result.earlyRepayment,
    crisisTest: result.crisisTest,
    tco: result.tco,
    taxShield: result.taxShield,
    suitability: result.suitability,
    riskAnalysis: result.riskAnalysis,
    businessCase: result.businessCase,
  };
}

/** Stanje po mesecima, ako je sačuvano i ako je vrednost vozila poznata. */
export function getWealthTimeline({
  investmentTimeline,
}: ReportData): WealthTimelinePoint[] | null {
  return investmentTimeline &&
    investmentTimeline.length > 1 &&
    typeof investmentTimeline[0].vehicleValue === "number"
    ? investmentTimeline
    : null;
}

export interface OwnPayment {
  /** Prosečan mesečni iznos iz džepa, od meseca `fromMonth`. */
  monthly: number;
  /** `null`: isto važi za ceo rok. */
  fromMonth: number | null;
  source: "iz prihoda firme" | "iz plate";
}

/** Koliko korisnik mesečno daje za rate mimo uloženog novca. */
export function getOwnPayment(data: ReportData): OwnPayment {
  const { result, selfFunding, taxShield, tco } = data;
  // Poreska ušteda se računa samo za firme.
  const source = taxShield ? "iz prihoda firme" : "iz plate";
  if (!selfFunding) {
    return { monthly: Number(result.monthlyPayment), fromMonth: null, source };
  }
  const depleted = selfFunding.depletedMonth;
  const months = tco?.horizonMonths ?? 0;
  if (depleted === null || months <= depleted) {
    return { monthly: 0, fromMonth: null, source };
  }
  const shortfall =
    Number(result.totalInstallmentsPaid) - Number(result.totalFromInvestments);
  return {
    monthly: shortfall / (months - depleted),
    fromMonth: depleted + 1,
    source,
  };
}

/**
 * Koliko je scenario bolji (+) ili lošiji (-) od keša. Ista razlika kao u
 * poređenju troškova (uključuje i trošak obrade), da lista, zaključak i
 * poređenje ne bi mogli da se razlikuju. Starije simulacije nemaju `tco`.
 */
export function getCashAdvantage({
  result,
  scenario,
  tco,
}: ReportData): number {
  const cash = tco?.scenarios.cash;
  const current = tco?.scenarios[scenario];
  return cash && current
    ? cash.economicCost - current.economicCost
    : Number(result.netBenefit);
}
