/**
 * TCO (ukupni trošak vlasništva) i rezidualna vrednost imovine (Korak 2A).
 *
 * Iste formule koriste `GET /maintenances/tco/...` (GetProjectedTotalCostHandler),
 * `GET /market/valuation/...` (CalculateValuationHandler) i simulacije, da TCO u
 * poređenju scenarija bude isti kao na stranici imovine.
 */

export interface HoldingCostInput {
  insurances?: Array<{ annual_premium: number | string }> | null;
  maintenances?: Array<{
    estimated_cost: number | string;
    frequency_months: number | string;
  }> | null;
  annualPropertyTax?: number | string | null;
}

export interface MonthlyHoldingCosts {
  monthlyInsurance: number;
  monthlyMaintenance: number;
  monthlyPropertyTax: number;
  /** Osiguranje + održavanje (bez poreza na imovinu), kao `calculateMonthlyHoldingCost`. */
  monthlyInsuranceAndMaintenance: number;
  /** Osiguranje + održavanje + porez na imovinu. */
  monthlyTotal: number;
}

/** Mesečni troškovi držanja imovine. Održavanje sa `frequency_months <= 0` se preskače. */
export function calculateMonthlyHoldingCosts(
  input: HoldingCostInput,
): MonthlyHoldingCosts {
  const monthlyInsurance =
    (input.insurances ?? []).reduce(
      (sum, ins) => sum + Number(ins.annual_premium),
      0,
    ) / 12;

  const monthlyMaintenance = (input.maintenances ?? []).reduce((sum, m) => {
    const frequency = Number(m.frequency_months);
    return frequency > 0 ? sum + Number(m.estimated_cost) / frequency : sum;
  }, 0);

  const annualTax = Number(input.annualPropertyTax ?? 0);
  const monthlyPropertyTax =
    Number.isFinite(annualTax) && annualTax > 0 ? annualTax / 12 : 0;

  const monthlyInsuranceAndMaintenance = monthlyInsurance + monthlyMaintenance;
  return {
    monthlyInsurance,
    monthlyMaintenance,
    monthlyPropertyTax,
    monthlyInsuranceAndMaintenance,
    monthlyTotal: monthlyInsuranceAndMaintenance + monthlyPropertyTax,
  };
}

export interface DepreciationCurve {
  year_1_pct: number | string;
  annual_avg_pct: number | string;
  is_appreciation: boolean;
}

/**
 * Umanjenje stope pada vrednosti kada imovina ima evidentirano održavanje ili
 * osiguranje (redovno održavana imovina sporije gubi vrednost).
 */
export const MAINTENANCE_DEPRECIATION_FACTOR = 0.8;

/**
 * Projektovana tržišna vrednost imovine posle `months` meseci.
 * - Prva godina koristi `year_1_pct`, svaka sledeća `annual_avg_pct` (godišnje, složeno).
 * - Kod pada vrednosti uz evidentirano održavanje stopa se množi sa 0.8.
 * - Nepotpuna poslednja godina se ukamaćuje srazmerno: (1 ± r)^(meseci/12).
 * Za cele godine rezultat je identičan ranijem obračunu u CalculateValuationHandler.
 */
export function projectAssetValue(
  initialValue: number,
  curve: DepreciationCurve,
  months: number,
  hasCareRecords: boolean,
): number {
  if (!Number.isFinite(initialValue) || initialValue <= 0 || months <= 0) {
    return Math.max(initialValue, 0);
  }

  const rateForYear = (year: number) => {
    let rate =
      year === 1 ? Number(curve.year_1_pct) : Number(curve.annual_avg_pct);
    if (!curve.is_appreciation && hasCareRecords) {
      rate *= MAINTENANCE_DEPRECIATION_FACTOR;
    }
    return rate;
  };

  const applyRate = (value: number, rate: number, fraction: number) => {
    const factor = curve.is_appreciation ? 1 + rate : 1 - rate;
    return value * Math.pow(Math.max(factor, 0), fraction);
  };

  let value = initialValue;
  const fullYears = Math.floor(months / 12);
  for (let year = 1; year <= fullYears; year++) {
    value = applyRate(value, rateForYear(year), 1);
  }

  const remainingMonths = months - fullYears * 12;
  if (remainingMonths > 0) {
    value = applyRate(value, rateForYear(fullYears + 1), remainingMonths / 12);
  }

  return value;
}

/**
 * Procenjena vrednost imovine na kraju perioda, po njenoj tržišnoj kategoriji.
 * `null` kada kategorija nije poznata. Koriste je TCO simulacije i rata zakupa.
 */
export function projectAssetResidualValue(
  asset: {
    marketCategory?: DepreciationCurve | null;
    maintenances?: unknown[] | null;
    insurances?: unknown[] | null;
  },
  price: number,
  months: number,
): number | null {
  if (!asset.marketCategory) return null;
  const hasCareRecords =
    (asset.maintenances?.length ?? 0) > 0 ||
    (asset.insurances?.length ?? 0) > 0;
  return projectAssetValue(price, asset.marketCategory, months, hasCareRecords);
}

export type ScenarioKey = 'cash' | 'financed' | 'self_funding';

export interface ScenarioTcoInput {
  /** Nominalni iznos plaćen za sticanje imovine (cena kod keša; učešće + rate kod finansiranja). */
  acquisitionCost: number;
  /** Jednokratni trošak obrade kredita (0 kod keša). */
  processingFee: number;
  /** Troškovi držanja (osiguranje, održavanje, porez na imovinu) za ceo period. */
  operatingCosts: number;
  /** Projektovana vrednost imovine na kraju perioda (null kada nije poznata). */
  residualValue: number | null;
  /**
   * Prednost scenarija u krajnjem bogatstvu u odnosu na kupovinu za keš (`netBenefit`).
   * Za keš je 0. Pozitivna vrednost smanjuje ekonomski trošak.
   */
  netBenefitVsCash: number;
}

export interface ScenarioTco {
  acquisitionCost: number;
  processingFee: number;
  operatingCosts: number;
  residualValue: number | null;
  /** Nominalni TCO = sticanje + obrada + držanje - rezidualna vrednost. */
  totalCostOfOwnership: number;
  /**
   * Ekonomski trošak = TCO kupovine za keš - prednost scenarija (`netBenefit`).
   * Uračunava vremensku vrednost novca (prinos portfolija i oportunitetni trošak
   * rata iz Koraka 1A), pa su scenariji uporedivi.
   */
  economicCost: number;
}

/** Nominalni TCO jednog scenarija (ekonomski trošak dodaje `compareScenarioTco`). */
export function nominalTco(input: ScenarioTcoInput): number {
  return (
    input.acquisitionCost +
    input.processingFee +
    input.operatingCosts -
    (input.residualValue ?? 0)
  );
}

/**
 * Poređenje scenarija po TCO-u. Keš je referenca: njegov ekonomski trošak je
 * jednak nominalnom TCO-u, a finansirani scenariji su umanjeni za svoj
 * `netBenefit` (i uvećani za trošak obrade, koji `netBenefit` ne sadrži).
 * Najpovoljniji scenario je onaj sa najnižim ekonomskim troškom.
 */
export function compareScenarioTco(
  scenarios: Partial<Record<ScenarioKey, ScenarioTcoInput>> & {
    cash: ScenarioTcoInput;
  },
): {
  scenarios: Partial<Record<ScenarioKey, ScenarioTco>>;
  cheapestScenario: ScenarioKey;
} {
  const cashTco = nominalTco(scenarios.cash);
  const result: Partial<Record<ScenarioKey, ScenarioTco>> = {};
  let cheapest: ScenarioKey = 'cash';
  let cheapestCost = Number.POSITIVE_INFINITY;

  for (const key of ['cash', 'financed', 'self_funding'] as const) {
    const input = scenarios[key];
    if (!input) continue;
    const totalCostOfOwnership = nominalTco(input);
    const economicCost =
      key === 'cash'
        ? cashTco
        : cashTco - input.netBenefitVsCash + input.processingFee;
    result[key] = {
      acquisitionCost: input.acquisitionCost,
      processingFee: input.processingFee,
      operatingCosts: input.operatingCosts,
      residualValue: input.residualValue,
      totalCostOfOwnership,
      economicCost,
    };
    // Strogo manje: kod jednakog troška prednost ima jednostavniji scenario (keš).
    if (economicCost < cheapestCost - 1e-9) {
      cheapest = key;
      cheapestCost = economicCost;
    }
  }

  return { scenarios: result, cheapestScenario: cheapest };
}
