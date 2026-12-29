import {
  findDebtFixes,
  getInstallment,
  type FinancingQuote,
} from './debt-fixes';
import { formatMonths, formatYears } from 'src/common/text/months';
import { calculateDtiPercent } from './loan-math';
import { isRental } from './product-installment';
import { getDebtLimits, toDscr, type IncomeAndDebt } from './suitability';

/**
 * „Koliko ste spremni za zahtev“: ocena od A do D za jednu ponudu i izabrane
 * uslove, sa savetom uz svaku stavku. Pragovi su naši i vidljivi korisniku.
 * Ocena je savet: ne menja kamatu i nije kreditni rejting.
 */

export type ReadinessGrade = 'A' | 'B' | 'C' | 'D';
const GRADES: ReadinessGrade[] = ['D', 'C', 'B', 'A'];

export interface EmploymentFacts {
  kind: 'employed' | 'self_employed' | 'unemployed' | 'business';
  /** Početak zaposlenja ili osnivanje; `null` kada nije uneto. */
  since: Date | null;
  isPermanent: boolean;
  /** Firma je unela negativnu neto dobit. */
  hasLoss: boolean;
}

export interface ReadinessTerms {
  downPaymentPct: number;
  tenureMonths: number;
}

export interface ReadinessAdvice {
  text: string;
  /** Ocena stavke i ukupna ocena posle saveta; `null` kada ih ne znamo. */
  itemGrade: ReadinessGrade | null;
  overall: ReadinessGrade | null;
  /** Uslovi koji daju taj ishod; `null` kada se menja nešto drugo. */
  terms: ReadinessTerms | null;
}

export interface ReadinessItem {
  key: 'burden' | 'stability' | 'reserve' | 'downPayment';
  title: string;
  /** `null` kada podatak nije unet; tada ne ulazi u ukupnu ocenu. */
  grade: ReadinessGrade | null;
  fact: string;
  advice: ReadinessAdvice | null;
}

export interface Readiness {
  overall: ReadinessGrade;
  /** Bar jedna stavka nije ocenjena jer podatak nije unet. */
  isPartial: boolean;
  /** Prihod je potvrđen dokumentom. Ne utiče na ocenu. */
  incomeVerified: boolean;
  items: ReadinessItem[];
  /** Šta bi donela niža kamata. Pretpostavka, a ne ponuda. */
  lowerRate: {
    points: number;
    monthlyPayment: number;
    totalSaving: number;
  } | null;
}

export interface ReadinessInput {
  quote: FinancingQuote;
  processingFeePct: number;
  income: IncomeAndDebt;
  maxDtiAllowed: number | string;
  savings: number | null;
  employment: EmploymentFacts | null;
  incomeVerified: boolean;
  now?: Date;
}

/** Granice za A, B i C; ispod poslednje je D. */
type Thresholds = [a: number, b: number, c: number];

const BEST_BURDEN_PCT = 30;
/** Firme: zarada pokriva sve rate bar dva puta. */
const BEST_BUSINESS_BURDEN_PCT = 50;
/** Koliko meseci svih rata pokriva novac posle učešća i obrade. */
const RESERVE_MONTHS: Thresholds = [6, 3, 1];
const DOWN_PAYMENT_PCT: Thresholds = [30, 20, 10];
/** Meseci rada ili poslovanja. */
const PERMANENT_MONTHS: Thresholds = [12, 6, 0];
const TEMPORARY_MONTHS: Thresholds = [Infinity, 12, 6];
const OWN_BUSINESS_MONTHS: Thresholds = [36, 24, 12];
const LOWER_RATE_POINTS = 0.5;

const EPSILON = 1e-6;

const round = (value: number) => Math.round(value * 100) / 100;
const money = (value: number) =>
  `${Math.round(value).toLocaleString('sr-Latn-RS')} €`;
const decimal = (value: number) =>
  value.toLocaleString('sr-Latn-RS', { maximumFractionDigits: 2 });

/** 3 za A, 0 za D: koliko je granica dostignuto. */
const pointsFor = (value: number, thresholds: Thresholds) =>
  thresholds.filter((limit) => value >= limit - EPSILON).length;

const toGrade = (points: number) => GRADES[points];

function monthsSince(since: Date, now: Date): number {
  const months =
    (now.getFullYear() - since.getFullYear()) * 12 +
    now.getMonth() -
    since.getMonth();
  return Math.max(now.getDate() < since.getDate() ? months - 1 : months, 0);
}

/** Granica koju stavka treba da dostigne za sledeću ocenu. */
const nextThreshold = (points: number, thresholds: Thresholds) =>
  thresholds[2 - points];

/**
 * Prosek ocenjenih stavki, ali najviše jedan stepen bolje od najslabije.
 * Rata preko granice ponude sama daje D, jer takav zahtev ne prolazi.
 */
export function combineGrades(
  burden: number,
  others: Array<number | null>,
): number {
  if (burden === 0) return 0;
  const known = [burden, ...others.filter((points) => points !== null)];
  const average = known.reduce((sum, points) => sum + points, 0) / known.length;
  return Math.min(Math.round(average), Math.min(...known) + 1);
}

interface Stability {
  points: number | null;
  fact: string;
  adviceText: string | null;
  /** Ocena stavke posle saveta. */
  nextPoints: number | null;
}

function assessStability(
  employment: EmploymentFacts | null,
  now: Date,
): Stability {
  if (employment?.kind === 'unemployed') {
    return {
      points: 0,
      fact: 'Na profilu ste naveli da niste zaposleni.',
      adviceText:
        'Banke i lizing kuće traže redovan prihod, od zaposlenja ili sopstvenog posla.',
      nextPoints: null,
    };
  }
  if (!employment?.since) {
    return {
      points: null,
      fact: 'Ne znamo od kada radite.',
      adviceText: 'Unesite datum početka rada na profilu.',
      nextPoints: null,
    };
  }

  const { kind, isPermanent, hasLoss } = employment;
  const isEmployee = kind === 'employed';
  const thresholds = !isEmployee
    ? OWN_BUSINESS_MONTHS
    : isPermanent
      ? PERMANENT_MONTHS
      : TEMPORARY_MONTHS;
  const months = monthsSince(employment.since, now);
  const byAge = pointsFor(months, thresholds);
  const duration =
    months >= 24 ? formatYears(Math.floor(months / 12)) : formatMonths(months);
  const fact = isEmployee
    ? `Radite ${duration}, na ${isPermanent ? 'neodređeno' : 'određeno'} vreme.`
    : kind === 'business'
      ? `Firma posluje ${duration}${hasLoss ? ', a poslednju godinu je završila sa gubitkom' : ''}.`
      : `Sopstveni posao vodite ${duration}.`;

  if (hasLoss && byAge > 1) {
    return {
      points: 1,
      fact,
      adviceText: 'Godina sa dobiti vraća ovu stavku na bolju ocenu.',
      nextPoints: byAge,
    };
  }
  if (byAge === 3)
    return { points: 3, fact, adviceText: null, nextPoints: null };
  const next = nextThreshold(byAge, thresholds);
  if (next === Infinity) {
    return {
      points: byAge,
      fact,
      adviceText: 'Ugovor na neodređeno vreme podiže ovu stavku.',
      nextPoints: 3,
    };
  }
  return {
    points: byAge,
    fact,
    adviceText: `Vreme radi za vas: sledeća ocena je za ${formatMonths(next - months)}.`,
    nextPoints: byAge + 1,
  };
}

/** `null` bez pozitivnog prihoda ili kada zakup za ove uslove ne postoji. */
export function assessReadiness(input: ReadinessInput): Readiness | null {
  const { quote, income } = input;
  const monthlyIncome = income.monthlyNetIncome;
  if (monthlyIncome === null || !(monthlyIncome > 0)) return null;

  const isBusiness = income.source === 'business';
  const rental = isRental(quote.productType);
  const { maxPct, cautionPct } = getDebtLimits(
    income.source,
    input.maxDtiAllowed,
  );
  // Udeo prihoda: manje je bolje, pa se poredi sa suprotnim znakom.
  const burdenLimits: Thresholds = [
    -Math.min(
      isBusiness ? BEST_BUSINESS_BURDEN_PCT : BEST_BURDEN_PCT,
      cautionPct,
    ),
    -cautionPct,
    -maxPct,
  ];
  const stability = assessStability(input.employment, input.now ?? new Date());

  /** Ocene za bilo koje uslove, dugove i ušteđevinu; isto računa i savete. */
  const evaluate = ({
    downPaymentPct = quote.downPaymentPct,
    months = quote.months,
    obligations = income.externalMonthlyDebt,
    savings = input.savings,
    stabilityPoints = stability.points,
  } = {}) => {
    const plan = getInstallment(quote, downPaymentPct, months);
    if (!plan) return null;
    const downPayment = (quote.assetPrice * downPaymentPct) / 100;
    const upfront =
      downPayment +
      ((quote.assetPrice - downPayment) * input.processingFeePct) / 100;
    const allPayments = plan.monthlyPayment + obligations;
    const sharePct = calculateDtiPercent(allPayments, monthlyIncome) ?? 0;
    const left = savings === null ? null : savings - upfront;
    const points = {
      burden: pointsFor(-sharePct, burdenLimits),
      stability: stabilityPoints,
      reserve:
        left === null ? null : pointsFor(left / allPayments, RESERVE_MONTHS),
      // Kod zakupa se vozilo vraća, pa učešće nije merilo sigurnosti.
      downPayment: rental ? null : pointsFor(downPaymentPct, DOWN_PAYMENT_PCT),
    };
    return {
      ...plan,
      upfront,
      allPayments,
      sharePct,
      left,
      points,
      overall: combineGrades(points.burden, [
        points.stability,
        points.reserve,
        points.downPayment,
      ]),
    };
  };
  type Changes = NonNullable<Parameters<typeof evaluate>[0]>;

  const current = evaluate();
  if (!current) return null;
  const { points } = current;

  const toAdvice = (
    key: ReadinessItem['key'],
    text: string,
    changes: Changes,
  ): ReadinessAdvice | null => {
    const after = evaluate(changes);
    // Savet koji jednu stavku popravlja, a ukupnu ocenu kvari, nije savet.
    if (!after || after.overall < current.overall) return null;
    const itemPoints = after.points[key];
    const { downPaymentPct, months } = changes;
    return {
      text,
      itemGrade: itemPoints === null ? null : toGrade(itemPoints),
      overall: toGrade(after.overall),
      terms:
        downPaymentPct === undefined && months === undefined
          ? null
          : {
              downPaymentPct: downPaymentPct ?? quote.downPaymentPct,
              tenureMonths: months ?? quote.months,
            },
    };
  };
  const plainAdvice = (text: string): ReadinessAdvice => ({
    text,
    itemGrade: null,
    overall: null,
    terms: null,
  });

  const getBurdenAdvice = (): ReadinessAdvice | null => {
    if (points.burden === 3) return null;
    const fixes = findDebtFixes({
      quote,
      monthlyNetIncome: monthlyIncome,
      existingMonthlyDebt: income.externalMonthlyDebt,
      targetDtiPct: -nextThreshold(points.burden, burdenLimits),
    });
    if (!fixes) return null;
    const { debtToClose, downPayment, term, both, maxVehiclePrice } = fixes;
    const canPay = (pct: number) =>
      input.savings === null ||
      (evaluate({ downPaymentPct: pct })?.left ?? -1) >= 0;
    const options = [
      debtToClose !== null &&
        toAdvice(
          'burden',
          `Smanjite postojeće mesečne obaveze za ${money(Math.ceil(debtToClose))}: zatvorite ratu ili smanjite limit kartica i minusa.`,
          { obligations: income.externalMonthlyDebt - debtToClose },
        ),
      downPayment &&
        canPay(downPayment.downPaymentPct) &&
        toAdvice(
          'burden',
          `Dajte učešće ${decimal(downPayment.downPaymentPct)}% (${money(downPayment.downPayment)}), pa je rata ${money(downPayment.monthlyPayment)}.`,
          { downPaymentPct: downPayment.downPaymentPct },
        ),
      term &&
        toAdvice(
          'burden',
          `Izaberite rok od ${formatMonths(term.months)}, pa je rata ${money(term.monthlyPayment)}, a ukupna kamata ${money(term.interestChange)} viša.`,
          { months: term.months },
        ),
      both &&
        canPay(both.downPaymentPct) &&
        toAdvice(
          'burden',
          `Dajte učešće ${decimal(both.downPaymentPct)}% i izaberite rok od ${formatMonths(both.months)}, pa je rata ${money(both.monthlyPayment)}.`,
          { downPaymentPct: both.downPaymentPct, months: both.months },
        ),
    ].filter((option) => !!option);
    const rank = ({ overall }: ReadinessAdvice) =>
      overall === null ? -1 : GRADES.indexOf(overall);
    // Od jednako dobrih ostaje prvi: manje dugova je najjeftinije rešenje.
    const best = options.reduce<ReadinessAdvice | null>(
      (top, option) => (top && rank(top) >= rank(option) ? top : option),
      null,
    );
    if (best) return best;
    return plainAdvice(
      maxVehiclePrice
        ? `Za bolju ocenu je potrebno jeftinije vozilo, do oko ${money(maxVehiclePrice)} uz iste uslove.`
        : 'Postojeće obaveze su već prevelike za novu ratu. Prvo smanjite njih.',
    );
  };

  const getReserveAdvice = (): ReadinessAdvice | null => {
    if (points.reserve === null || current.left === null) {
      return plainAdvice(
        isBusiness
          ? 'Na profilu unesite novac na računima firme.'
          : 'Unesite ušteđevinu na profilu.',
      );
    }
    if (points.reserve === 3) return null;
    const missing = Math.ceil(
      nextThreshold(points.reserve, RESERVE_MONTHS) * current.allPayments -
        current.left,
    );
    return toAdvice('reserve', `Uštedite još ${money(missing)}.`, {
      savings: (input.savings ?? 0) + missing,
    });
  };

  const getDownPaymentAdvice = (): ReadinessAdvice | null => {
    if (points.downPayment === null || points.downPayment === 3) return null;
    const downPaymentPct = nextThreshold(points.downPayment, DOWN_PAYMENT_PCT);
    const after = evaluate({ downPaymentPct });
    if (after?.left != null && after.left < 0) {
      return plainAdvice(
        `Za ${downPaymentPct}% učešća treba da uštedite još ${money(Math.ceil(-after.left))}.`,
      );
    }
    return (
      toAdvice(
        'downPayment',
        `Dajte učešće ${downPaymentPct}% (${money((quote.assetPrice * downPaymentPct) / 100)}).`,
        { downPaymentPct },
      ) ??
      plainAdvice(
        'Veće učešće bi vam potrošilo rezervu, pa vam se sada ne isplati.',
      )
    );
  };

  const describeReserve = () => {
    if (current.left === null) {
      return isBusiness
        ? 'Ne znamo koliko novca firma ima na računima.'
        : 'Ne znamo kolika vam je ušteđevina.';
    }
    if (current.left < 0) {
      return `Učešće i obrada su ${money(current.upfront)}, a imate ${money(input.savings ?? 0)}.`;
    }
    const months = Math.floor(current.left / current.allPayments + EPSILON);
    return `Posle učešća i obrade ostaje vam ${money(current.left)}, a to je ${months === 0 ? 'manje od jednog meseca' : formatMonths(months)} svih rata.`;
  };

  const items: ReadinessItem[] = [
    {
      key: 'burden',
      title: 'Opterećenje ratama',
      grade: toGrade(points.burden),
      fact: isBusiness
        ? `Zarada firme pokriva sve rate ${decimal(toDscr(current.sharePct) ?? 0)} puta.`
        : `Na sve rate ide ${decimal(current.sharePct)}% prihoda.`,
      advice: getBurdenAdvice(),
    },
    {
      key: 'stability',
      title: isBusiness ? 'Poslovanje firme' : 'Sigurnost prihoda',
      grade: stability.points === null ? null : toGrade(stability.points),
      fact: stability.fact,
      advice:
        stability.adviceText === null
          ? null
          : stability.nextPoints === null
            ? plainAdvice(stability.adviceText)
            : toAdvice('stability', stability.adviceText, {
                stabilityPoints: stability.nextPoints,
              }),
    },
    {
      key: 'reserve',
      title: 'Rezerva posle učešća',
      grade: points.reserve === null ? null : toGrade(points.reserve),
      fact: describeReserve(),
      advice: getReserveAdvice(),
    },
  ];
  if (points.downPayment !== null) {
    items.push({
      key: 'downPayment',
      title: 'Učešće',
      grade: toGrade(points.downPayment),
      fact: `Dajete ${decimal(quote.downPaymentPct)}% cene.`,
      advice: getDownPaymentAdvice(),
    });
  }

  const lowerRatePlan =
    quote.annualRatePct > LOWER_RATE_POINTS
      ? getInstallment(
          { ...quote, annualRatePct: quote.annualRatePct - LOWER_RATE_POINTS },
          quote.downPaymentPct,
          quote.months,
        )
      : null;

  return {
    overall: toGrade(current.overall),
    incomeVerified: input.incomeVerified,
    isPartial: items.some(({ grade }) => grade === null),
    items,
    lowerRate: lowerRatePlan && {
      points: LOWER_RATE_POINTS,
      monthlyPayment: round(lowerRatePlan.monthlyPayment),
      totalSaving: round(
        (current.monthlyPayment - lowerRatePlan.monthlyPayment) * quote.months,
      ),
    },
  };
}
