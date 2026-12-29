import { ProductType } from 'src/common/entities/financial-product.entity';
import {
  getPlanFigures,
  type FinancingPlan,
  type PlanFigures,
} from './financing-plan';
import {
  resolveInvestmentCostRates,
  type InvestmentCostRates,
} from './investment-account';
import { isRental } from './product-installment';
import { runSelfFundingPath } from './self-funding-path';

/**
 * „Koji auto mogu?“: od ušteđevine i mesečnog iznosa do vozila.
 *
 * Od ušteđevine se plaćaju učešće i obrada, a ostatak se ulaže i plaća rate po
 * pravilima self-fundinga. Šta uloženi novac ne pokrije, korisnik doplaćuje
 * svakog meseca, zajedno sa servisima i osiguranjem.
 */

/** Kao podrazumevana rezerva u formi simulacije. */
export const AFFORDABILITY_BUFFER_MONTHS = 2;
const DOWN_PAYMENT_STEP = 5;
const MAX_DOWN_PAYMENT_PCT = 90;

export interface Budget {
  savings: number;
  /** Koliko mesečno može da izdvoji za auto, bez goriva. */
  monthlyBudget: number;
  months: number;
  annualReturnPct: number;
  /** Zakup dolazi u obzir samo ako korisnik pristaje da vrati vozilo. */
  includeRental: boolean;
}

export interface AffordabilityOffer {
  productId: string;
  productType: ProductType;
  providerName: string | null;
  annualRatePct: number;
  processingFeePct: number;
  minDownPaymentPct: number;
  maxTenureMonths: number;
  /** Najveća rata uz prihode korisnika; `null` kada prihodi nisu uneti. */
  maxInstallment: number | null;
}

export interface AffordabilityVehicle {
  price: number;
  /** Servisi i osiguranje mesečno. */
  holdingMonthly: number;
  vehicleValueAt: (month: number) => number | null;
}

export type AffordabilityStatus =
  /** Uloženi novac plaća sve rate. */
  | 'self_funded'
  /** Deo rate se doplaćuje iz džepa. */
  | 'with_contribution'
  /** Rata je previsoka, ali ušteđevina pokriva celu cenu. */
  | 'cash_only'
  | 'out_of_reach';

export interface AffordablePlan {
  productId: string;
  productType: ProductType;
  providerName: string | null;
  annualRatePct: number;
  vehicleReturned: boolean;
  downPaymentPct: number;
  /** Učešće i obrada. */
  upfront: number;
  monthlyPayment: number;
  /** Ostatak ušteđevine koji se ulaže, sa rezervom. */
  invested: number;
  /** Deo rate iz džepa. */
  contribution: number;
}

export interface VehicleAffordability {
  status: AffordabilityStatus;
  canPayCash: boolean;
  holdingMonthly: number;
  /** Doplata za ratu, servisi i osiguranje; kod keša bez rate. */
  monthlyFromPocket: number | null;
  plan: AffordablePlan | null;
  /** Dovoljno je jedno od dva; `null` kada to samo po sebi ne pomaže. */
  missing: { savings: number | null; monthly: number | null } | null;
  /** Mogao bi po ušteđevini i mesečnom iznosu, ali je rata prevelika za prihode. */
  isLimitedByIncome: boolean;
}

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * Koliko ušteđevine treba za svaki evro rate koji plaća uloženi novac, zajedno
 * sa rezervom. Putanja je srazmerna iznosima, pa se granica traži samo jednom
 * i važi za sva vozila i ponude sa istim rokom.
 */
export function savingsPerInstallmentEuro(
  months: number,
  annualReturnPct: number,
  costs: InvestmentCostRates = resolveInvestmentCostRates(),
): number {
  const monthlyRate = annualReturnPct / 100 / 12;
  const isEnough = (initialInvested: number) =>
    runSelfFundingPath({
      initialInvested,
      monthlyPayment: 1,
      loanTermMonths: months,
      bufferMonths: AFFORDABILITY_BUFFER_MONTHS,
      costs,
      monthlyReturn: () => monthlyRate,
      opportunityMonthlyRate: monthlyRate,
    }).depletedMonth === null;

  let low = 0;
  // Bez prinosa su potrebne sve rate i provizija na kupovinu i prodaju.
  let high = months * 1.2;
  for (let i = 0; i < 50; i++) {
    const middle = (low + high) / 2;
    if (isEnough(middle)) high = middle;
    else low = middle;
  }
  return high + Math.min(AFFORDABILITY_BUFFER_MONTHS, months);
}

function getFigures(
  vehicle: AffordabilityVehicle,
  offer: AffordabilityOffer,
  downPaymentPct: number,
  months: number,
): PlanFigures | null {
  const plan: FinancingPlan = {
    scenario: 'self_funding',
    assetPrice: vehicle.price,
    productType: offer.productType,
    annualRatePct: offer.annualRatePct,
    processingFeePct: offer.processingFeePct,
    downPaymentPct,
    months,
    bufferMonths: AFFORDABILITY_BUFFER_MONTHS,
    costs: resolveInvestmentCostRates(),
    vehicleValueAt: vehicle.vehicleValueAt,
  };
  try {
    return getPlanFigures(plan);
  } catch {
    // Učešće je veće od celog zakupa ili vrednost vozila nije poznata.
    return null;
  }
}

function downPaymentOptions(minPct: number): number[] {
  const options: number[] = [];
  // Adresa i klizači rade sa celim procentima.
  for (
    let pct = Math.ceil(minPct);
    pct <= MAX_DOWN_PAYMENT_PCT;
    pct += DOWN_PAYMENT_STEP
  ) {
    options.push(pct);
  }
  return options;
}

/** @param perEuro Rezultat `savingsPerInstallmentEuro` za isti rok i prinos. */
export function assessAffordability(
  vehicle: AffordabilityVehicle,
  offers: AffordabilityOffer[],
  budget: Budget,
  perEuro: number,
): VehicleAffordability {
  const { savings, monthlyBudget, months } = budget;
  const holdingMonthly = round(vehicle.holdingMonthly);
  const available = monthlyBudget - holdingMonthly;
  const canPayCash = savings >= vehicle.price;

  const plans: AffordablePlan[] = [];
  let neededSavings = Infinity;
  let hasRejectedByIncome = false;
  for (const offer of offers) {
    if (offer.maxTenureMonths < months) continue;
    if (isRental(offer.productType) && !budget.includeRental) continue;
    for (const downPaymentPct of downPaymentOptions(offer.minDownPaymentPct)) {
      const figures = getFigures(vehicle, offer, downPaymentPct, months);
      if (!figures) continue;
      const { upfront, monthlyPayment } = figures;
      const invested = savings - upfront;
      const uncovered = monthlyPayment - invested / perEuro;
      // Banka gleda celu ratu, i kada je plaća uloženi novac.
      if (
        offer.maxInstallment !== null &&
        monthlyPayment > offer.maxInstallment
      ) {
        hasRejectedByIncome ||= invested >= 0 && uncovered <= available;
        continue;
      }
      if (available >= 0) {
        neededSavings = Math.min(
          neededSavings,
          upfront + Math.max(monthlyPayment - available, 0) * perEuro,
        );
      }
      if (invested < 0) continue;
      plans.push({
        productId: offer.productId,
        productType: offer.productType,
        providerName: offer.providerName,
        annualRatePct: offer.annualRatePct,
        vehicleReturned: isRental(offer.productType),
        downPaymentPct,
        upfront: round(upfront),
        monthlyPayment,
        invested: round(invested),
        // Manje od centa je razlika u zaokruživanju, a ne doplata.
        contribution: uncovered < 0.01 ? 0 : round(uncovered),
      });
    }
  }

  // Najmanje iz džepa; kada uloženi novac plaća sve, najniža kamata pa učešće.
  plans.sort(
    (a, b) =>
      a.contribution - b.contribution ||
      a.annualRatePct - b.annualRatePct ||
      a.downPaymentPct - b.downPaymentPct,
  );
  const plan = plans[0] ?? null;
  const base = { canPayCash, holdingMonthly, isLimitedByIncome: false };

  if (plan && plan.contribution <= available) {
    return {
      ...base,
      status: plan.contribution === 0 ? 'self_funded' : 'with_contribution',
      monthlyFromPocket: round(plan.contribution + holdingMonthly),
      plan,
      missing: null,
    };
  }
  if (canPayCash && available >= 0) {
    return {
      ...base,
      isLimitedByIncome: hasRejectedByIncome,
      status: 'cash_only',
      monthlyFromPocket: holdingMonthly,
      plan: null,
      missing: null,
    };
  }

  if (available >= 0) neededSavings = Math.min(neededSavings, vehicle.price);
  // Uz keš iz džepa idu samo servisi i osiguranje.
  const lowestMonthly = canPayCash
    ? holdingMonthly
    : plan && plan.contribution + holdingMonthly;
  return {
    ...base,
    isLimitedByIncome: hasRejectedByIncome,
    status: 'out_of_reach',
    monthlyFromPocket: null,
    plan: null,
    missing: {
      savings: Number.isFinite(neededSavings)
        ? Math.ceil(neededSavings - savings)
        : null,
      monthly:
        lowestMonthly === null
          ? null
          : Math.ceil(lowestMonthly - monthlyBudget),
    },
  };
}
