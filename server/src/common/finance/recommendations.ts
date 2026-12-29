import {
  evaluatePlan,
  getPlanFigures,
  type FinancingPlan,
} from './financing-plan';
import {
  createReturnSampler,
  type CorrelationInput,
  type InstrumentRiskInput,
} from './monte-carlo';
import { isRental } from './product-installment';
import { runSelfFundingPath } from './self-funding-path';

/**
 * Preporuke uz simulaciju: koliki prinos je potreban, šta donosi drugo učešće
 * ili rok i šta pomaže kada uloženi novac verovatno neće pokriti sve rate.
 *
 * Duži rok i manje učešće uz očekivani prinos skoro uvek izgledaju bolje, jer
 * više novca ostaje uloženo. Zato svaka varijanta nosi i ishod uz upola manji
 * prinos, a kod self-fundinga i verovatnoću da portfolio plati sve rate.
 */

/** Ispod ove verovatnoće se predlaže kako da plan postane sigurniji. */
export const TARGET_SUCCESS_PCT = 80;

const DOWN_PAYMENT_STEPS = [0, 10, 20, 30, 40, 50, 60];
const TERM_STEPS = [12, 24, 36, 48, 60, 72, 84];
const MAX_RETURN_PCT = 50;

export interface PlanVariant {
  downPaymentPct: number;
  months: number;
  isChosen: boolean;
  upfront: number;
  monthlyPayment: number;
  totalInterest: number;
  invested: number;
  advantageVsCash: number;
  /** Isto, ako prinos bude upola manji od očekivanog. */
  cautiousAdvantageVsCash: number;
  /** Koliko često portfolio sam plati sve rate; `null` bez self-fundinga. */
  successProbabilityPct: number | null;
}

/** Svaka izmena je sama dovoljna za ciljnu verovatnoću; `null` kada nije. */
export interface Remedies {
  targetSuccessPct: number;
  currentSuccessPct: number;
  /** Dodatni novac uložen na početku. */
  extraCapital: number | null;
  /** Deo svake rate koji korisnik plaća sam. */
  monthlyContribution: number | null;
  /** Najviša kamata uz koju plan postaje dovoljno siguran. */
  maxAnnualRatePct: number | null;
}

export interface Recommendations {
  expectedReturnPct: number;
  cautiousReturnPct: number;
  requiredReturn: {
    /** Godišnji prinos uz koji je ishod isti kao kod keša. */
    beatCashPct: number | null;
    /** Najmanji stalan prinos uz koji portfolio plaća sve rate. */
    payInstallmentsPct: number | null;
  };
  downPayments: PlanVariant[];
  terms: {
    /** Svi rokovi su upoređeni posle ovoliko meseci; `null` kod zakupa. */
    comparedAtMonth: number | null;
    variants: PlanVariant[];
  };
  /** `null` kada je plan dovoljno siguran ili nije self-funding. */
  remedies: Remedies | null;
}

export interface RecommendationsInput {
  plan: FinancingPlan;
  minDownPaymentPct: number;
  maxTenureMonths: number;
  expectedReturnPct: number;
  instruments: InstrumentRiskInput[];
  correlations: CorrelationInput[];
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Najmanji korak `0..max` koji zadovoljava uslov; uslov je dalje uvek ispunjen. */
function firstStep(max: number, isEnough: (step: number) => boolean) {
  if (!isEnough(max)) return null;
  let low = 0;
  let high = max;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (isEnough(middle)) high = middle;
    else low = middle + 1;
  }
  return low;
}

/** Najmanji godišnji prinos na stoti deo procenta, zaokružen naviše. */
export function requiredReturnPct(isEnough: (annualPct: number) => boolean) {
  const step = firstStep(MAX_RETURN_PCT * 100, (s) => isEnough(s / 100));
  return step === null ? null : step / 100;
}

/** Izabrana vrednost i dve najbliže, po mogućstvu po jedna sa svake strane. */
export function pickAround(steps: number[], chosen: number): number[] {
  const lower = steps.filter((s) => s < chosen).sort((a, b) => b - a);
  const higher = steps.filter((s) => s > chosen).sort((a, b) => a - b);
  const fromLower = Math.min(lower.length, higher.length > 0 ? 1 : 2);
  return [
    ...lower.slice(0, fromLower),
    chosen,
    ...higher.slice(0, 2 - fromLower),
  ].sort((a, b) => a - b);
}

/** `null` kada nema finansiranog iznosa, pa nema ni šta da se preporuči. */
export function buildRecommendations(
  input: RecommendationsInput,
): Recommendations | null {
  const { plan: chosen, expectedReturnPct } = input;
  const cautiousReturnPct = Math.min(expectedReturnPct, expectedReturnPct / 2);
  const isSelfFunding = chosen.scenario === 'self_funding';
  if (!(getPlanFigures(chosen).principal > 0)) return null;

  // Isti prinosi kao u analizi rizika. Računaju se jednom po roku, jer se
  // verovatnoća ispod traži više puta, a server za to vreme čeka.
  const samples = new Map<number, ReturnType<typeof drawReturns>>();
  const sampleReturns = (months: number) => {
    const sample = samples.get(months) ?? drawReturns(input, months);
    samples.set(months, sample);
    return sample;
  };

  const successPct = (
    plan: FinancingPlan,
    { extraCapital = 0, monthlyContribution = 0 } = {},
  ): number => {
    const { principal, monthlyPayment } = getPlanFigures(plan);
    // Portfolio plaća samo ostatak rate, pa je i rezerva srazmerno manja.
    const payment = Math.max(monthlyPayment - monthlyContribution, 0);
    const { returns, iterations, expectedMonthly } = sampleReturns(plan.months);
    let successes = 0;
    for (let path = 0; path < iterations; path++) {
      const { depletedMonth } = runSelfFundingPath({
        initialInvested:
          principal -
          payment * Math.min(plan.bufferMonths, plan.months) +
          extraCapital,
        monthlyPayment: payment,
        loanTermMonths: plan.months,
        bufferMonths: plan.bufferMonths,
        costs: plan.costs,
        monthlyReturn: (month) => returns[path * plan.months + month - 1],
        opportunityMonthlyRate: expectedMonthly,
      });
      if (depletedMonth === null) successes++;
    }
    return round((successes / iterations) * 100);
  };
  const chosenSuccess = isSelfFunding ? successPct(chosen) : null;

  const toVariant = (
    terms: Pick<FinancingPlan, 'downPaymentPct' | 'months'>,
    horizonMonths?: number,
  ): PlanVariant[] => {
    const plan = { ...chosen, ...terms };
    const isChosen =
      terms.months === chosen.months &&
      terms.downPaymentPct === chosen.downPaymentPct;
    if (!isChosen && !isPossible(plan)) return [];
    const figures = getPlanFigures(plan);
    const outcome = (returnPct: number) =>
      round(evaluatePlan(plan, returnPct, horizonMonths).advantageVsCash);
    return [
      {
        ...terms,
        isChosen,
        upfront: round(figures.upfront),
        monthlyPayment: figures.monthlyPayment,
        totalInterest: figures.totalInterest,
        invested: round(figures.invested),
        advantageVsCash: outcome(expectedReturnPct),
        cautiousAdvantageVsCash: outcome(cautiousReturnPct),
        successProbabilityPct:
          isChosen || !isSelfFunding ? chosenSuccess : successPct(plan),
      },
    ];
  };

  const { minDownPaymentPct, maxTenureMonths } = input;
  const downPayments = pickAround(
    [...new Set([minDownPaymentPct, ...DOWN_PAYMENT_STEPS])].filter(
      (pct) => pct >= minDownPaymentPct,
    ),
    chosen.downPaymentPct,
  ).flatMap((downPaymentPct) =>
    toVariant({ downPaymentPct, months: chosen.months }),
  );

  const termOptions = pickAround(
    TERM_STEPS.filter((months) => months <= maxTenureMonths),
    chosen.months,
  );
  // Posle kraćeg zakupa vozila više nema, pa isti dan nije pošteno poređenje.
  const comparedAtMonth = isRental(chosen.productType)
    ? null
    : Math.max(...termOptions);
  const variants = termOptions.flatMap((months) =>
    toVariant(
      { months, downPaymentPct: chosen.downPaymentPct },
      comparedAtMonth ?? months,
    ),
  );

  return {
    expectedReturnPct,
    cautiousReturnPct: round(cautiousReturnPct),
    requiredReturn: {
      beatCashPct: requiredReturnPct(
        (pct) => evaluatePlan(chosen, pct).advantageVsCash >= 0,
      ),
      payInstallmentsPct: isSelfFunding
        ? requiredReturnPct(
            (pct) => evaluatePlan(chosen, pct).depletedMonth === null,
          )
        : null,
    },
    downPayments,
    terms: { comparedAtMonth, variants },
    remedies:
      chosenSuccess !== null && chosenSuccess < TARGET_SUCCESS_PCT
        ? findRemedies(chosen, chosenSuccess, successPct)
        : null,
  };
}

function drawReturns(input: RecommendationsInput, months: number) {
  const { next, iterations, expectedMonthly } = createReturnSampler({
    instruments: input.instruments,
    correlations: input.correlations,
    fallbackExpectedAnnualReturnPct: input.expectedReturnPct,
  });
  const returns = Float64Array.from({ length: iterations * months }, next);
  return { returns, iterations, expectedMonthly };
}

/** Zakup možda ne postoji za ove uslove, a rezerva može da premaši ceo iznos. */
function isPossible(plan: FinancingPlan): boolean {
  try {
    return getPlanFigures(plan).invested >= 0;
  } catch {
    return false;
  }
}

function findRemedies(
  plan: FinancingPlan,
  currentSuccessPct: number,
  successPct: (
    plan: FinancingPlan,
    changes?: { extraCapital?: number; monthlyContribution?: number },
  ) => number,
): Remedies {
  const { principal, monthlyPayment } = getPlanFigures(plan);
  const isEnough = (pct: number) => pct >= TARGET_SUCCESS_PCT;
  const CAPITAL_STEP = 50;

  const capitalSteps = firstStep(Math.ceil(principal / CAPITAL_STEP), (step) =>
    isEnough(successPct(plan, { extraCapital: step * CAPITAL_STEP })),
  );
  // Cela rata iz džepa više nije self-funding, pa to nije rešenje.
  const contribution = firstStep(Math.floor(monthlyPayment * 0.9), (euros) =>
    isEnough(successPct(plan, { monthlyContribution: euros })),
  );
  const tenths = Math.floor(plan.annualRatePct * 10);
  const rateCut = firstStep(tenths, (cut) =>
    isEnough(successPct({ ...plan, annualRatePct: (tenths - cut) / 10 })),
  );

  return {
    targetSuccessPct: TARGET_SUCCESS_PCT,
    currentSuccessPct,
    extraCapital: capitalSteps === null ? null : capitalSteps * CAPITAL_STEP,
    monthlyContribution: contribution,
    maxAnnualRatePct: rateCut === null ? null : (tenths - rateCut) / 10,
  };
}
