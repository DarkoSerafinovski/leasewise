import {
  amountToAmortize,
  calculateAnnuityPayment,
  assertValidTenure,
} from 'src/common/finance/loan-math';
import {
  projectAssetValue,
  type DepreciationCurve,
} from 'src/common/finance/tco';
import { resolveInvestmentCostRates } from 'src/common/finance/investment-account';
import { runSelfFundingPath } from 'src/common/finance/self-funding-path';
import { FuelType } from 'src/common/entities/vehicles.entity';

/**
 * Stvarni trošak vozila i poređenje načina plaćanja (javni kalkulator).
 *
 * Svaki podatak koji korisnik ne unese zamenjuje se procenom, a sve korišćene
 * vrednosti se vraćaju u `assumptions` da bi mogle da se vide i promene.
 *
 * Razlika između lizinga:
 * - Kredit i finansijski lizing: otplaćuje se cela cena, vozilo ostaje korisniku,
 *   pa se njegova vrednost na kraju oduzima od troška.
 * - Operativni lizing: plaća se korišćenje i vozilo se vraća, pa na kraju nema
 *   vrednosti koja se oduzima.
 */

/** Isti padovi vrednosti kao kategorije „Nova vozila“ i „Polovna vozila“ u bazi. */
const NEW_VEHICLE_CURVE: DepreciationCurve = {
  year_1_pct: 0.2,
  annual_avg_pct: 0.12,
  is_appreciation: false,
};
const USED_VEHICLE_CURVE: DepreciationCurve = {
  year_1_pct: 0.1,
  annual_avg_pct: 0.09,
  is_appreciation: false,
};

/** Kilometraža za koju važe krive pada vrednosti. */
export const REFERENCE_ANNUAL_KM = 15_000;
/** Promena vrednosti na svakih 1.000 km razlike od referentne kilometraže. */
const VALUE_CHANGE_PER_1000_KM = 0.003;
const MAX_MILEAGE_PENALTY = 0.25;
const MAX_MILEAGE_BONUS = 0.05;

/** Potrošnja na 100 km (l, odnosno kWh za električna vozila). */
const DEFAULT_CONSUMPTION: Record<FuelType, number> = {
  [FuelType.PETROL]: 6.8,
  [FuelType.DIESEL]: 5.8,
  [FuelType.HYBRID]: 5,
  [FuelType.ELECTRIC]: 17,
};

/** Cene u evrima: gorivo do 25. 12. 2026. (190 i 227 din/l), a struja je okvirna (kWh). */
const DEFAULT_ENERGY_PRICE: Record<FuelType, number> = {
  [FuelType.PETROL]: 1.62,
  [FuelType.DIESEL]: 1.94,
  [FuelType.HYBRID]: 1.62,
  [FuelType.ELECTRIC]: 0.15,
};

/** Okvirno gorivo ili struja mesečno, uz prosečnu potrošnju za tu vrstu goriva. */
export const estimateMonthlyFuel = (
  fuelType: FuelType,
  monthlyKm: number,
): number =>
  (monthlyKm / 100) *
  DEFAULT_CONSUMPTION[fuelType] *
  DEFAULT_ENERGY_PRICE[fuelType];

/** Servisi godišnje za novo vozilo i referentnu kilometražu. */
const DEFAULT_MAINTENANCE: Record<FuelType, number> = {
  [FuelType.PETROL]: 350,
  [FuelType.DIESEL]: 450,
  [FuelType.HYBRID]: 350,
  [FuelType.ELECTRIC]: 200,
};

/** Registracija sa obaveznim osiguranjem i porezom na upotrebu. */
const DEFAULT_REGISTRATION = 300;
const DEFAULT_KASKO_PCT_OF_PRICE = 0.035;
const KASKO_MAX_VEHICLE_AGE = 7;
/** Operativni lizing se po pravilu nudi za nova i skoro nova vozila. */
export const OPERATING_LEASE_MAX_VEHICLE_AGE = 2;

export const DEFAULT_LOAN_RATE_PCT = 8.5;
export const DEFAULT_FINANCIAL_LEASE_RATE_PCT = 5.75;
export const DEFAULT_OPERATING_LEASE_RATE_PCT = 6.1;
export const DEFAULT_PROCESSING_FEE_PCT = 1;

export interface VehicleCostInput {
  price: number;
  /** Starost vozila u godinama; 0 je novo. */
  vehicleAgeYears: number;
  fuelType: FuelType;
  annualKm: number;
  months: number;
  downPaymentPct: number;
  consumptionPer100Km?: number;
  energyPrice?: number;
  annualMaintenance?: number;
  annualTires?: number;
  annualRegistration?: number;
  annualKasko?: number;
  residualValue?: number;
  loanRatePct?: number;
  financialLeaseRatePct?: number;
  processingFeePct?: number;
  /** Mesečna rata iz ponude za operativni lizing. Bez nje se rata procenjuje. */
  operatingLeaseMonthly?: number;
  operatingLeaseDownPayment?: number;
  /** Rata iz ponude već pokriva servise, gume, registraciju i kasko. */
  operatingLeaseIncludesServices?: boolean;
  /** Očekivani godišnji prinos u procentima; uz njega se računa i self-funding. */
  investmentReturnPct?: number;
}

/** Keš rezerva u ratama, ista kao početna vrednost u formi za simulaciju. */
export const PREVIEW_BUFFER_MONTHS = 2;

/** Pregled self-fundinga uz finansijski lizing, sa stalnim prinosom. */
export interface SelfFundingPreview {
  /** Finansirani iznos: novac koji ostaje za ulaganje i rezervu. */
  financedAmount: number;
  totalInterest: number;
  /** Zarada posle poreza i provizije. */
  portfolioEarnings: number;
  /** Ostatak portfolija posle poslednje rate, poreza i provizije. */
  finalPortfolioValue: number;
  /** Prvi mesec u kome portfolio ne može da pokrije rate. */
  depletedMonth: number | null;
  /** Ukupan iznos rata koji korisnik doplaćuje. */
  shortfall: number;
  /** Prednost u odnosu na keš, posle kamate, poreza, provizije i troška obrade. */
  advantageVsCash: number;
}

export type VehicleCostAssumptions = Required<
  Pick<
    VehicleCostInput,
    | 'consumptionPer100Km'
    | 'energyPrice'
    | 'annualMaintenance'
    | 'annualTires'
    | 'annualRegistration'
    | 'annualKasko'
    | 'residualValue'
    | 'loanRatePct'
    | 'financialLeaseRatePct'
    | 'processingFeePct'
  >
>;

export type PaymentOptionKey =
  | 'cash'
  | 'loan'
  | 'financial_lease'
  | 'operating_lease';

export interface PaymentOption {
  key: PaymentOptionKey;
  /** Da li vozilo na kraju ostaje korisniku. */
  keepsVehicle: boolean;
  /** Plaćeno odmah: cena, odnosno učešće i trošak obrade. */
  upfront: number;
  monthlyPayment: number;
  /** Rata i tekući troškovi zajedno. */
  monthlyOutflow: number;
  residualValue: number;
  totalCost: number;
  costPerMonth: number;
  costPerKm: number;
  /**
   * Godišnji prinos (posle poreza) koji bi novac sačuvan na početku morao da
   * donese da bi ova opcija koštala isto kao keš. Za keš je `null`.
   */
  breakEvenReturnPct: number | null;
}

export interface VehicleCostResult {
  assumptions: VehicleCostAssumptions;
  /** Prosečan mesečni trošak po stavkama pri kupovini za keš. */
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
  /** Razlog zbog kog operativni lizing nije prikazan. */
  operatingLeaseUnavailableReason: string | null;
  /** Postoji samo kada je unet očekivani prinos. */
  selfFunding?: SelfFundingPreview;
}

/** Vrednost vozila na kraju perioda, uz korekciju za kilometražu. */
export function estimateVehicleResidualValue(
  input: Pick<
    VehicleCostInput,
    'price' | 'vehicleAgeYears' | 'annualKm' | 'months'
  >,
): number {
  const curve =
    input.vehicleAgeYears > 0 ? USED_VEHICLE_CURVE : NEW_VEHICLE_CURVE;
  // Redovno održavanje se podrazumeva jer ulazi u trošak, kao u simulacijama.
  const value = projectAssetValue(input.price, curve, input.months, true);

  const extraThousandsKm =
    ((input.annualKm - REFERENCE_ANNUAL_KM) * input.months) / 12 / 1000;
  const change = Math.min(
    Math.max(
      -extraThousandsKm * VALUE_CHANGE_PER_1000_KM,
      -MAX_MILEAGE_PENALTY,
    ),
    MAX_MILEAGE_BONUS,
  );
  return Math.min(value * (1 + change), input.price);
}

function resolveAssumptions(input: VehicleCostInput): VehicleCostAssumptions {
  const mileageFactor = 0.4 + 0.6 * (input.annualKm / REFERENCE_ANNUAL_KM);
  const ageFactor = Math.min(1 + 0.08 * input.vehicleAgeYears, 2.2);

  return {
    consumptionPer100Km:
      input.consumptionPer100Km ?? DEFAULT_CONSUMPTION[input.fuelType],
    energyPrice: input.energyPrice ?? DEFAULT_ENERGY_PRICE[input.fuelType],
    annualMaintenance:
      input.annualMaintenance ??
      Math.round(
        DEFAULT_MAINTENANCE[input.fuelType] * mileageFactor * ageFactor,
      ),
    // Komplet od oko 450 € na 45.000 km, uz donju granicu zbog starenja guma.
    annualTires:
      input.annualTires ??
      Math.round(Math.max((input.annualKm / 45_000) * 450, 75)),
    annualRegistration: input.annualRegistration ?? DEFAULT_REGISTRATION,
    annualKasko:
      input.annualKasko ??
      (input.vehicleAgeYears <= KASKO_MAX_VEHICLE_AGE
        ? Math.round(input.price * DEFAULT_KASKO_PCT_OF_PRICE)
        : 0),
    residualValue:
      input.residualValue ?? Math.round(estimateVehicleResidualValue(input)),
    loanRatePct: input.loanRatePct ?? DEFAULT_LOAN_RATE_PCT,
    financialLeaseRatePct:
      input.financialLeaseRatePct ?? DEFAULT_FINANCIAL_LEASE_RATE_PCT,
    processingFeePct: input.processingFeePct ?? DEFAULT_PROCESSING_FEE_PCT,
  };
}

/**
 * Godišnji prinos pri kom je sadašnja vrednost budućih plaćanja jednaka novcu
 * koji je sačuvan na početku (interna stopa prinosa, složeno na godišnjem nivou).
 * `null` kada jedinstveno rešenje ne postoji u opsegu.
 */
export function breakEvenAnnualReturnPct(params: {
  savedUpfront: number;
  extraMonthlyCost: number;
  /** Koliko se na kraju ima manje nego kod keša (vrednost vozila). */
  extraFinalCost: number;
  months: number;
}): number | null {
  const { savedUpfront, extraMonthlyCost, extraFinalCost, months } = params;
  if (savedUpfront <= 0 || extraMonthlyCost < 0 || extraFinalCost < 0) {
    return null;
  }

  const gap = (rate: number) => {
    let present = extraFinalCost / Math.pow(1 + rate, months);
    for (let month = 1; month <= months; month++) {
      present += extraMonthlyCost / Math.pow(1 + rate, month);
    }
    return present - savedUpfront;
  };

  // Sadašnja vrednost opada sa stopom, pa je najviše jedno rešenje.
  let low = -0.05;
  let high = 0.1;
  if (gap(low) < 0 || gap(high) > 0) return null;
  for (let i = 0; i < 100; i++) {
    const middle = (low + high) / 2;
    if (gap(middle) > 0) low = middle;
    else high = middle;
  }
  return (Math.pow(1 + (low + high) / 2, 12) - 1) * 100;
}

/** Rata operativnog lizinga: otplata pada vrednosti uz kamatu, bez učešća. */
export function estimateOperatingLeasePayment(
  price: number,
  residualValue: number,
  annualRatePct: number,
  months: number,
): number {
  return calculateAnnuityPayment(
    Math.max(amountToAmortize(price, residualValue, annualRatePct, months), 0),
    annualRatePct,
    months,
  );
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Ista pravila kao simulacija (`CalculateSelfFundingHandler`), uz trošak obrade. */
function previewSelfFunding(params: {
  principal: number;
  monthlyPayment: number;
  fee: number;
  months: number;
  annualReturnPct: number;
}): SelfFundingPreview {
  const { principal, monthlyPayment, months } = params;
  const monthlyReturn = params.annualReturnPct / 100 / 12;
  const bufferMonths = Math.min(PREVIEW_BUFFER_MONTHS, months);
  const path = runSelfFundingPath({
    initialInvested: Math.max(principal - monthlyPayment * bufferMonths, 0),
    monthlyPayment,
    loanTermMonths: months,
    bufferMonths,
    costs: resolveInvestmentCostRates(),
    monthlyReturn: () => monthlyReturn,
    opportunityMonthlyRate: monthlyReturn,
  });
  const totalInterest = monthlyPayment * months - principal;

  return {
    financedAmount: round(principal),
    totalInterest: round(totalInterest),
    portfolioEarnings: round(path.portfolioEarnings),
    finalPortfolioValue: round(path.finalPortfolioValue),
    depletedMonth: path.depletedMonth,
    shortfall: round(path.totalShortfall),
    advantageVsCash: round(
      path.portfolioEarnings -
        totalInterest -
        path.shortfallOpportunityCost -
        params.fee,
    ),
  };
}

/** Ukupan trošak vozila i poređenje keša, kredita i dve vrste lizinga. */
export function calculateVehicleCost(
  input: VehicleCostInput,
): VehicleCostResult {
  assertValidTenure(input.months);
  const { price, months } = input;
  const assumptions = resolveAssumptions(input);
  const { residualValue } = assumptions;
  const totalKm = (input.annualKm * months) / 12;

  const monthlyEnergy =
    ((input.annualKm / 100) *
      assumptions.consumptionPer100Km *
      assumptions.energyPrice) /
    12;
  const monthlyServices =
    (assumptions.annualMaintenance +
      assumptions.annualTires +
      assumptions.annualRegistration +
      assumptions.annualKasko) /
    12;
  const monthlyRunning = monthlyEnergy + monthlyServices;

  const buildOption = (option: {
    key: PaymentOptionKey;
    upfront: number;
    monthlyPayment: number;
    keepsVehicle: boolean;
    running?: number;
  }): PaymentOption => {
    const running = option.running ?? monthlyRunning;
    const finalValue = option.keepsVehicle ? residualValue : 0;
    const monthlyOutflow = option.monthlyPayment + running;
    const totalCost = option.upfront + monthlyOutflow * months - finalValue;
    const breakEven =
      option.key === 'cash'
        ? null
        : breakEvenAnnualReturnPct({
            savedUpfront: price - option.upfront,
            extraMonthlyCost: monthlyOutflow - monthlyRunning,
            extraFinalCost: residualValue - finalValue,
            months,
          });

    return {
      key: option.key,
      keepsVehicle: option.keepsVehicle,
      upfront: round(option.upfront),
      monthlyPayment: round(option.monthlyPayment),
      monthlyOutflow: round(monthlyOutflow),
      residualValue: round(finalValue),
      totalCost: round(totalCost),
      costPerMonth: round(totalCost / months),
      costPerKm: round(totalCost / totalKm),
      breakEvenReturnPct: breakEven === null ? null : round(breakEven),
    };
  };

  const downPayment = (price * input.downPaymentPct) / 100;
  const principal = price - downPayment;
  const fee = (principal * assumptions.processingFeePct) / 100;
  const financed = (key: 'loan' | 'financial_lease', ratePct: number) =>
    buildOption({
      key,
      upfront: downPayment + fee,
      monthlyPayment: calculateAnnuityPayment(principal, ratePct, months),
      keepsVehicle: true,
    });

  const options = [
    buildOption({
      key: 'cash',
      upfront: price,
      monthlyPayment: 0,
      keepsVehicle: true,
    }),
    financed('loan', assumptions.loanRatePct),
    financed('financial_lease', assumptions.financialLeaseRatePct),
  ];

  const hasOffer = input.operatingLeaseMonthly !== undefined;
  let operatingLeaseUnavailableReason: string | null = null;
  if (hasOffer || input.vehicleAgeYears <= OPERATING_LEASE_MAX_VEHICLE_AGE) {
    options.push(
      buildOption({
        key: 'operating_lease',
        upfront: hasOffer ? (input.operatingLeaseDownPayment ?? 0) : 0,
        monthlyPayment:
          input.operatingLeaseMonthly ??
          estimateOperatingLeasePayment(
            price,
            residualValue,
            DEFAULT_OPERATING_LEASE_RATE_PCT,
            months,
          ),
        keepsVehicle: false,
        running:
          hasOffer && input.operatingLeaseIncludesServices
            ? monthlyEnergy
            : monthlyRunning,
      }),
    );
  } else {
    operatingLeaseUnavailableReason =
      'Operativni lizing se obično nudi samo za nova i skoro nova vozila. Ako imate ponudu, unesite ratu.';
  }

  const cheapest = options.reduce((best, option) =>
    option.totalCost < best.totalCost ? option : best,
  );

  return {
    assumptions,
    monthlyBreakdown: {
      depreciation: round((price - residualValue) / months),
      energy: round(monthlyEnergy),
      maintenance: round(assumptions.annualMaintenance / 12),
      tires: round(assumptions.annualTires / 12),
      registration: round(assumptions.annualRegistration / 12),
      kasko: round(assumptions.annualKasko / 12),
    },
    totalKm: round(totalKm),
    options,
    cheapestOption: cheapest.key,
    operatingLeaseUnavailableReason,
    ...(input.investmentReturnPct !== undefined && {
      selfFunding: previewSelfFunding({
        principal,
        monthlyPayment: calculateAnnuityPayment(
          principal,
          assumptions.financialLeaseRatePct,
          months,
        ),
        fee,
        months,
        annualReturnPct: input.investmentReturnPct,
      }),
    }),
  };
}
