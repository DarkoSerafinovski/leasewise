import {
  amountToAmortize,
  calculateAnnuityPayment,
  calculateDtiPercent,
} from './loan-math';
import { netFutureValue, type InvestmentCostRates } from './investment-account';
import { runSelfFundingPath } from './self-funding-path';
import { MIN_DSCR, toDscr } from './suitability';

/**
 * Stres testovi self-fundinga (Korak 2B). Svaki scenario ponavlja
 * determinističku putanju simulacije sa izmenjenim ulazima:
 * - pad tržišta: portfolio gubi X% tokom prve godine (ravnomerno po mesecima),
 *   a posle toga ostvaruje očekivani prinos;
 * - skok referentne stope: kod varijabilnih proizvoda rata se preračunava sa
 *   stopom uvećanom za X p.p. za ceo period. Fiksna stopa nije pogođena;
 * - pad prihoda: putanja portfolija je ista, ali se proverava DTI sa umanjenim
 *   prihodom (sposobnost da korisnik nosi ratu ako portfolio zakaže).
 */

export interface StressScenarioDefinition {
  key: string;
  label: string;
  /** Pad vrednosti portfolija u prvoj godini, u % (npr. 20). */
  marketDropPct?: number;
  /** Rast referentne kamatne stope, u procentnim poenima (npr. 2). */
  rateShockPp?: number;
  /** Pad mesečnog prihoda, u % (100 = potpun gubitak prihoda). */
  incomeDropPct?: number;
}

export const DEFAULT_STRESS_SCENARIOS: StressScenarioDefinition[] = [
  {
    key: 'market_crash_20',
    label: 'Pad tržišta 20% u prvoj godini',
    marketDropPct: 20,
  },
  {
    key: 'market_crash_30',
    label: 'Pad tržišta 30% u prvoj godini',
    marketDropPct: 30,
  },
  {
    key: 'rate_shock_2pp',
    label: 'Rast referentne stope +2 p.p.',
    rateShockPp: 2,
  },
  { key: 'income_drop_30', label: 'Pad prihoda 30%', incomeDropPct: 30 },
  {
    key: 'income_loss_100',
    label: 'Potpun gubitak prihoda',
    incomeDropPct: 100,
  },
  {
    key: 'combined',
    label: 'Kombinovano: pad tržišta 20%, stopa +2 p.p., prihod -30%',
    marketDropPct: 20,
    rateShockPp: 2,
    incomeDropPct: 30,
  },
];

export interface StressTestBaseInput {
  principal: number;
  /** Operativni lizing: vrednost sa kojom se vozilo vraća (inače 0). */
  returnedValue?: number;
  monthlyPayment: number;
  /** Ugovorna godišnja stopa u % (nominalna + indeks). */
  annualRatePct: number;
  isVariableRate: boolean;
  loanTermMonths: number;
  bufferMonths: number;
  /** Porez i provizija, isti kao u simulaciji. */
  costs: InvestmentCostRates;
  expectedAnnualReturnPct: number;
  /** Podaci za DTI; null kada prihod nije poznat. */
  income: {
    monthlyNetIncome: number;
    existingMonthlyDebt: number;
    maxDtiAllowed: number;
    /** Firme čitaju istu proveru kao pokrivenost rata zaradom (DSCR). */
    isBusiness?: boolean;
  } | null;
}

export type StressSeverity = 'ok' | 'warning' | 'critical';

export interface StressOutcome {
  monthlyPayment: number;
  selfFundingSurvives: boolean;
  depletedMonth: number | null;
  /** Manjak koji korisnik doplaćuje iz džepa. */
  totalShortfall: number;
  finalPortfolioValue: number;
  netBenefit: number;
}

export interface StressScenarioResult extends StressOutcome {
  key: string;
  label: string;
  /** Rast manjka u odnosu na osnovni scenario. */
  shortfallIncreaseVsBaseline: number;
  paymentIncrease: number;
  incomeImpact: {
    incomeAfterShock: number;
    dtiAfterShockPct: number | null;
    withinDtiLimit: boolean | null;
  } | null;
  severity: StressSeverity;
  summary: string;
  notes: string[];
}

export interface StressTestReport {
  baseline: StressOutcome;
  scenarios: StressScenarioResult[];
  /** Najgori scenario po manjku (null ako nijedan nema manjak). */
  worstScenarioKey: string | null;
}

const round = (n: number) => Math.round(n * 100) / 100;
const fmt = (n: number) => n.toFixed(2);

function runOutcome(
  base: StressTestBaseInput,
  monthlyPayment: number,
  marketDropPct: number,
): StressOutcome {
  const n = base.loanTermMonths;
  const expectedMonthly = base.expectedAnnualReturnPct / 100 / 12;
  const initialBuffer = monthlyPayment * Math.min(base.bufferMonths, n);
  // Ako je rata porasla toliko da glavnica ne pokriva početni bafer, razlika je
  // odmah manjak (doplata iz džepa u mesecu 0).
  const initialGap = Math.max(initialBuffer - base.principal, 0);
  const drop = Math.min(Math.max(marketDropPct, 0), 100) / 100;
  const crashMonthly = drop > 0 ? Math.pow(1 - drop, 1 / 12) - 1 : 0;

  const path = runSelfFundingPath({
    initialInvested: Math.max(base.principal - initialBuffer, 0),
    monthlyPayment,
    loanTermMonths: n,
    bufferMonths: base.bufferMonths,
    costs: base.costs,
    monthlyReturn: (month) =>
      drop > 0 && month <= 12 ? crashMonthly : expectedMonthly,
    opportunityMonthlyRate: expectedMonthly,
  });

  const totalInterest =
    monthlyPayment * n + (base.returnedValue ?? 0) - base.principal;
  const gapOpportunityCost =
    netFutureValue(initialGap, expectedMonthly, n, base.costs) - initialGap;
  const totalShortfall = path.totalShortfall + initialGap;

  return {
    monthlyPayment: round(monthlyPayment),
    selfFundingSurvives: totalShortfall <= 1e-6,
    depletedMonth: initialGap > 0 ? 0 : path.depletedMonth,
    totalShortfall: round(totalShortfall),
    finalPortfolioValue: round(path.finalPortfolioValue),
    netBenefit: round(
      path.portfolioEarnings -
        totalInterest -
        path.shortfallOpportunityCost -
        gapOpportunityCost,
    ),
  };
}

export function runStressTests(
  base: StressTestBaseInput,
  scenarios: StressScenarioDefinition[] = DEFAULT_STRESS_SCENARIOS,
): StressTestReport {
  const baseline = runOutcome(base, base.monthlyPayment, 0);

  const results = scenarios.map((def): StressScenarioResult => {
    const notes: string[] = [];
    let payment = base.monthlyPayment;

    if (def.rateShockPp) {
      if (base.isVariableRate) {
        const shockedRatePct = base.annualRatePct + def.rateShockPp;
        payment = calculateAnnuityPayment(
          amountToAmortize(
            base.principal,
            base.returnedValue ?? 0,
            shockedRatePct,
            base.loanTermMonths,
          ),
          shockedRatePct,
          base.loanTermMonths,
        );
      } else {
        notes.push(
          'Proizvod ima fiksnu kamatnu stopu, pa rast referentne stope ne menja ratu.',
        );
      }
    }

    const outcome = runOutcome(base, payment, def.marketDropPct ?? 0);

    let incomeImpact: StressScenarioResult['incomeImpact'] = null;
    if (def.incomeDropPct) {
      if (base.income) {
        const incomeAfterShock =
          base.income.monthlyNetIncome *
          (1 - Math.min(Math.max(def.incomeDropPct, 0), 100) / 100);
        const dti = calculateDtiPercent(
          base.income.existingMonthlyDebt + payment,
          incomeAfterShock,
        );
        incomeImpact = {
          incomeAfterShock: round(incomeAfterShock),
          dtiAfterShockPct: dti === null ? null : round(dti),
          withinDtiLimit:
            dti === null
              ? false
              : dti <= base.income.maxDtiAllowed * 100 + 1e-9,
        };
      } else {
        notes.push(
          'Prihod korisnika nije poznat, pa uticaj na zaduženost nije proveren.',
        );
      }
    }

    const shortfallIncrease = round(
      outcome.totalShortfall - baseline.totalShortfall,
    );
    const severity: StressSeverity = !outcome.selfFundingSurvives
      ? 'critical'
      : incomeImpact?.withinDtiLimit === false || shortfallIncrease > 0
        ? 'warning'
        : 'ok';

    const parts: string[] = [];
    parts.push(
      outcome.selfFundingSurvives
        ? 'Self-funding opstaje: portfolio pokriva sve rate.'
        : `Self-funding ne opstaje: portfolio se iscrpljuje u ${outcome.depletedMonth}. mesecu, a manjak iz džepa je ${fmt(outcome.totalShortfall)} €.`,
    );
    if (payment !== base.monthlyPayment) {
      parts.push(
        `Rata raste sa ${fmt(base.monthlyPayment)} € na ${fmt(payment)} €.`,
      );
    }
    if (incomeImpact) {
      parts.push(
        incomeImpact.dtiAfterShockPct === null
          ? 'Bez prihoda rata se ne može otplaćivati iz zarade.'
          : base.income?.isBusiness
            ? `Posle pada zarada pokriva sve rate ${fmt(toDscr(incomeImpact.dtiAfterShockPct) ?? 0)} puta${incomeImpact.withinDtiLimit ? ' (dovoljno)' : `, a potrebno je bar ${fmt(MIN_DSCR)}`}.`
            : `DTI posle pada prihoda: ${fmt(incomeImpact.dtiAfterShockPct)}%${incomeImpact.withinDtiLimit ? ' (u limitu)' : ' (iznad limita)'}.`,
      );
    }

    return {
      key: def.key,
      label: def.label,
      ...outcome,
      shortfallIncreaseVsBaseline: shortfallIncrease,
      paymentIncrease: round(payment - base.monthlyPayment),
      incomeImpact,
      severity,
      summary: parts.join(' '),
      notes,
    };
  });

  const worst = results
    .filter((r) => r.totalShortfall > 0)
    .sort((a, b) => b.totalShortfall - a.totalShortfall)[0];

  return {
    baseline,
    scenarios: results,
    worstScenarioKey: worst?.key ?? null,
  };
}
