import { formatMonths } from 'src/common/text/months';
import {
  netFutureValue,
  netFutureValueOfMonthlySeries,
  type InvestmentCostRates,
} from './investment-account';
import {
  assessCreditCapacity,
  type CreditCapacity,
  type IncomeAndDebt,
} from './suitability';

/**
 * „Moj finansijski plan“: gde je korisnik danas, šta da uradi i kojim redom, i
 * šta može da ima ako posle poslednje rate isti iznos nastavi da ulaže.
 *
 * Stanje se uvek računa iz sadašnjeg profila, a uslovi vozila iz sačuvane
 * simulacije. Plan polazi od toga da se ugovor potpisuje danas.
 */

/** Isto kao ocena A za rezervu u `readiness`. */
export const TARGET_RESERVE_MONTHS = 6;
/** Cilj inflacije NBS, isto kao srednja varijanta rasta plate. */
export const INFLATION_PCT = 3;
export const HORIZON_YEARS = [5, 10, 15];
/** Deo slobodnog novca za koji računamo da može da se odvaja; naša procena. */
const SAVING_SHARE = 0.5;
/** Manja razlika između načina kupovine nije vredna promene. */
const MIN_BETTER_WAY_EUR = 200;

export interface PlanVehicle {
  name: string;
  isRental: boolean;
  isSelfFunding: boolean;
  /** Portfolio plaća sve rate do kraja. */
  isFullySelfSustained: boolean;
  depletedMonth: number | null;
  assetPrice: number;
  downPayment: number;
  processingFee: number;
  monthlyPayment: number;
  months: number;
  /** Servisi, osiguranje i porez mesečno; `null` kada nisu poznati. */
  holdingCost: number | null;
  valueAtEnd: number | null;
  /** Ulaganja na kraju roka, posle poreza i provizije. */
  moneyAtEnd: number;
  advantageVsCash: number;
  /** Od kog meseca prodaja vozila pokriva dug, uz nižu cenu. */
  coveredFromMonth: number | null;
  maxDtiAllowed: number | string;
  /**
   * Način kupovine sa kojim se na kraju ima više, a korisnik ga može platiti;
   * `null` kada takvog nema.
   */
  betterWay: {
    label: string;
    difference: number;
    vehicleReturned: boolean;
  } | null;
}

export interface PlanFinancing {
  name: string;
  monthlyPayment: number;
  monthsLeft: number;
  /** Isplativa ponuda za refinansiranje. */
  refinancing: { providerName: string; ratePct: number; saving: number } | null;
}

export interface FinancialPlanInput {
  now: Date;
  isCompany: boolean;
  income: IncomeAndDebt;
  savings: number | null;
  quiz: 'ok' | 'expired' | 'missing';
  vehicle: PlanVehicle | null;
  financings: PlanFinancing[];
  /** Očekivani prinos portfolija iz simulacije; `null` kada nije poznat. */
  expectedReturnPct: number | null;
  costs: InvestmentCostRates;
}

export interface PlanStep {
  /** Meseci od danas; `null` je redovna obaveza bez datuma. */
  month: number | null;
  when: string;
  title: string;
  text: string;
}

export interface PlanToday {
  monthlyIncome: number | null;
  obligations: number;
  freeMonthly: number | null;
  /** Deo prihoda koji već ide na obaveze. */
  debtSharePct: number | null;
  savings: number | null;
  /** Koliko meseci obaveza pokriva ušteđevina; `null` bez obaveza ili ušteđevine. */
  reserveMonths: number | null;
}

export interface PlanLater {
  /** Mesec poslednje rate, od danas. */
  startMonth: number;
  startMoney: number;
  monthlyAmount: number;
  expectedReturnPct: number;
  outcomes: Array<{
    years: number;
    /** Bez ikakvog prinosa. */
    saved: number;
    cautious: number;
    expected: number;
    /** `expected` preračunato na današnje cene. */
    expectedToday: number;
  }>;
  /** Po mesecima od poslednje rate, do najdužeg roka. */
  byMonth: { saved: number[]; cautious: number[]; expected: number[] };
}

export interface FinancialPlan {
  today: PlanToday;
  /** Zaduženost sa novom ratom, uz sadašnji prihod. */
  capacity: CreditCapacity | null;
  steps: PlanStep[];
  later: PlanLater | null;
}

const money = (value: number) =>
  `${Math.round(value).toLocaleString('sr-Latn-RS')} €`;

const percent = (value: number) =>
  `${value.toLocaleString('sr-Latn-RS', { maximumFractionDigits: 2 })}%`;

/** „mart 2028.“ */
export function monthLabel(now: Date, monthsLater: number): string {
  const date = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + monthsLater, 1),
  );
  const month = date.toLocaleDateString('sr-Latn-RS', {
    month: 'long',
    timeZone: 'UTC',
  });
  return `${month} ${date.getUTCFullYear()}.`;
}

function describeToday({ income, savings }: FinancialPlanInput): PlanToday {
  const earned = income.monthlyNetIncome;
  const obligations = income.externalMonthlyDebt;
  return {
    monthlyIncome: earned,
    obligations,
    freeMonthly: earned === null ? null : earned - obligations,
    debtSharePct:
      earned === null || earned <= 0 ? null : (obligations / earned) * 100,
    savings,
    reserveMonths:
      savings === null || obligations <= 0 ? null : savings / obligations,
  };
}

/** Koliko bi se imalo svakog meseca posle poslednje rate. */
export function buildLater(
  input: Pick<FinancialPlanInput, 'costs' | 'expectedReturnPct'> & {
    vehicle: PlanVehicle;
  },
): PlanLater | null {
  const { vehicle, costs, expectedReturnPct } = input;
  if (expectedReturnPct === null) return null;
  // Rate koje je plaćao portfolio ne oslobađaju novac iz prihoda.
  const monthlyAmount =
    vehicle.isSelfFunding && vehicle.isFullySelfSustained
      ? 0
      : vehicle.monthlyPayment;
  const startMoney = vehicle.isSelfFunding ? vehicle.moneyAtEnd : 0;
  if (startMoney + monthlyAmount <= 0) return null;

  const lastMonth = HORIZON_YEARS[HORIZON_YEARS.length - 1] * 12;
  const valuesAt = (returnPct: number) => {
    const rate = returnPct / 100 / 12;
    return Array.from(
      { length: lastMonth + 1 },
      (_, month) =>
        netFutureValue(startMoney, rate, month, costs) +
        netFutureValueOfMonthlySeries(monthlyAmount, rate, month, costs),
    );
  };
  const byMonth = {
    saved: Array.from(
      { length: lastMonth + 1 },
      (_, month) => startMoney + monthlyAmount * month,
    ),
    cautious: valuesAt(expectedReturnPct / 2),
    expected: valuesAt(expectedReturnPct),
  };
  return {
    startMonth: vehicle.months,
    startMoney,
    monthlyAmount,
    expectedReturnPct,
    byMonth,
    outcomes: HORIZON_YEARS.map((years) => {
      const month = years * 12;
      const expected = byMonth.expected[month];
      return {
        years,
        saved: byMonth.saved[month],
        cautious: byMonth.cautious[month],
        expected,
        expectedToday:
          expected /
          Math.pow(1 + INFLATION_PCT / 100, vehicle.months / 12 + years),
      };
    }),
  };
}

/** Koraci pre potpisivanja, od najhitnijeg. */
function buildStepsNow(
  input: FinancialPlanInput,
  capacity: CreditCapacity | null,
): Array<Pick<PlanStep, 'title' | 'text'>> {
  const { isCompany, income, savings, vehicle, financings, quiz } = input;
  const steps: Array<Pick<PlanStep, 'title' | 'text'>> = [];
  const missing = [
    income.monthlyNetIncome === null || income.monthlyNetIncome <= 0
      ? isCompany
        ? 'zaradu firme'
        : 'prihod'
      : null,
    savings === null ? (isCompany ? 'raspoloživ novac' : 'ušteđevinu') : null,
  ].filter((item) => item !== null);
  if (missing.length > 0) {
    steps.push({
      title: 'Dopunite profil',
      text: `Unesite ${missing.join(' i ')}, pa ponovo preuzmite plan. Bez toga ne možemo da proverimo ${missing.length === 2 ? 'ni ratu ni rezervu' : savings === null ? 'rezervu' : 'da li je rata prevelika'}.`,
    });
  }

  if (!vehicle && financings.length === 0) {
    steps.push({
      title: 'Izaberite vozilo i sačuvajte simulaciju',
      text: 'Tada plan dobija ratu, datume i ono što vas čeka posle poslednje rate.',
    });
  }
  for (const { name, refinancing } of financings) {
    if (!refinancing) continue;
    steps.push({
      title: `Zamenite jeftinijim: ${name}`,
      text: `${refinancing.providerName} nudi kamatu od ${percent(refinancing.ratePct)}. Do kraja otplate biste uštedeli oko ${money(refinancing.saving)}, posle svih naknada.`,
    });
  }

  if (vehicle && capacity?.zone === 'over') {
    const max = capacity.maxAffordableInstallment ?? 0;
    steps.push({
      title: 'Ne potpisujte pod ovim uslovima',
      text:
        max > 0
          ? `Rata od ${money(vehicle.monthlyPayment)} je prevelika za sadašnji prihod. Tražite ratu do ${money(max)}: veće učešće, duži rok ili jeftinije vozilo.`
          : `Postojeće obaveze su već na granici, pa za novu ratu nema mesta. Prvo ih smanjite.`,
    });
  } else if (vehicle && capacity?.zone === 'caution') {
    steps.push({
      title: 'Razmislite o manjoj rati',
      text: `Rata od ${money(vehicle.monthlyPayment)} je u granici ponude, ali blizu nje. Veće učešće ili duži rok ostavljaju prostor za neplanirane troškove.`,
    });
  }

  if (vehicle?.isSelfFunding && savings !== null) {
    const needed = vehicle.assetPrice + vehicle.processingFee;
    if (savings < needed) {
      steps.push({
        title: 'Self-funding traži više novca',
        text: `Računa da imate ${money(needed)}: deo za učešće i obradu, a ostatak za ulaganje. Imate ${money(savings)}, pa ulaganje ne bi moglo da plaća rate kako je izračunato.`,
      });
    }
  }

  const reserve = buildReserveStep(input);
  if (reserve) steps.push(reserve);

  if (
    vehicle?.betterWay &&
    vehicle.betterWay.difference >= MIN_BETTER_WAY_EUR
  ) {
    steps.push({
      title: 'Razmislite i o drugom načinu',
      text: `Kada ste sačuvali simulaciju, bolji ishod je imao drugi način: ${vehicle.betterWay.label}. Na kraju biste imali ${money(vehicle.betterWay.difference)} više${vehicle.betterWay.vehicleReturned ? ', ali vozilo vraćate' : ''}.`,
    });
  }

  if (quiz !== 'ok' && vehicle) {
    steps.push({
      title:
        quiz === 'missing'
          ? 'Popunite upitnik o riziku'
          : 'Ponovite upitnik o riziku',
      text:
        quiz === 'missing'
          ? 'Pet pitanja pokazuju koliko pada ulaganja možete da podnesete. Bez njih ne znamo da li vam portfolio odgovara.'
          : 'Odgovori su stariji od godinu dana, a okolnosti se menjaju.',
    });
  }
  return steps;
}

function buildReserveStep({
  income,
  savings,
  vehicle,
}: FinancialPlanInput): Pick<PlanStep, 'title' | 'text'> | null {
  if (savings === null) return null;
  const monthly = income.externalMonthlyDebt + (vehicle?.monthlyPayment ?? 0);
  if (monthly <= 0) return null;
  const upfront = vehicle ? vehicle.downPayment + vehicle.processingFee : 0;
  const target = monthly * TARGET_RESERVE_MONTHS;
  const missing = target + upfront - savings;
  if (missing < 1) return null;

  const canSave =
    income.monthlyNetIncome === null
      ? 0
      : (income.monthlyNetIncome - income.externalMonthlyDebt) * SAVING_SHARE;
  return {
    title: `Odvojite još ${money(missing)}`,
    text: `Treba vam ${upfront > 0 ? `${money(upfront)} za učešće i obradu, i ` : ''}${money(target)} rezerve, da ${formatMonths(TARGET_RESERVE_MONTHS)} plaćate sve rate i bez prihoda (troškovi života nisu uračunati). Imate ${money(savings)}.${
      canSave > 0
        ? ` Ako odvajate ${money(canSave)} mesečno, to je polovina novca koji ostaje posle sadašnjih rata, treba vam ${formatMonths(Math.ceil(missing / canSave))}.`
        : ''
    }`,
  };
}

/** Od potpisivanja do poslednje rate. */
function buildVehicleSteps(
  vehicle: PlanVehicle,
  later: PlanLater | null,
): Array<Omit<PlanStep, 'when'> & { month: number }> {
  const { months, monthlyPayment, isRental, isSelfFunding } = vehicle;
  const upfront = vehicle.downPayment + vehicle.processingFee;
  const kept = vehicle.assetPrice - vehicle.downPayment;
  const steps: Array<Omit<PlanStep, 'when'> & { month: number }> = [
    {
      month: 0,
      title: `Početak otplate: ${vehicle.name}`,
      text: `${upfront > 0 ? `Odmah plaćate ${money(upfront)}, a zatim` : 'Plaćate'} ${money(monthlyPayment)} mesečno, ukupno ${formatMonths(months)}. ${
        isSelfFunding
          ? `Novac koji ne date za vozilo, ${money(kept)}, istog dana ide u ulaganje iz kog se plaćaju rate.`
          : `Obračun važi ako novac koji ne date za vozilo, ${money(kept)}, zaista imate i uložite.`
      }`,
    },
  ];
  if (isSelfFunding && vehicle.depletedMonth !== null) {
    steps.push({
      month: vehicle.depletedMonth,
      title: 'Rate prelaze na vas',
      text: `Uz očekivani prinos ulaganje se tada potroši, pa ostatak rata od ${money(monthlyPayment)} plaćate iz prihoda. Računajte na to na vreme.`,
    });
  }
  const covered = vehicle.coveredFromMonth;
  if (covered !== null && covered > 0 && covered < months) {
    steps.push({
      month: covered,
      title: 'Vozilo možete da prodate bez doplate',
      text: 'Od tada bi prodaja pokrila ceo dug, i uz cenu nižu od procene. Pre toga biste razliku doplatili.',
    });
  }
  const outcome = later?.outcomes.find(({ years }) => years === 10);
  steps.push({
    month: months,
    title: isRental ? 'Vraćate vozilo' : 'Poslednja rata, vozilo je vaše',
    text: [
      isRental
        ? 'Zakup se završava, pa birate novo vozilo ili ostajete bez rate.'
        : vehicle.valueAtEnd !== null
          ? `Procena je da će tada vredeti oko ${money(vehicle.valueAtEnd)}.`
          : '',
      isSelfFunding && vehicle.moneyAtEnd >= 1
        ? `U ulaganju bi ostalo oko ${money(vehicle.moneyAtEnd)}.`
        : '',
      outcome && later && later.monthlyAmount > 0
        ? `Ako ${money(later.monthlyAmount)} mesečno nastavite da ulažete, za još 10 godina imate između ${money(outcome.saved)} (bez zarade) i ${money(outcome.expected)} (uz očekivani prinos).`
        : outcome
          ? `Ako taj novac ne dirate, za još 10 godina bi uz očekivani prinos vredeo ${money(outcome.expected)}.`
          : '',
    ]
      .filter(Boolean)
      .join(' '),
  });
  return steps;
}

export function buildFinancialPlan(input: FinancialPlanInput): FinancialPlan {
  const { now, vehicle, income } = input;
  const today = describeToday(input);
  const capacity =
    vehicle &&
    assessCreditCapacity({
      monthlyNetIncome: income.monthlyNetIncome,
      existingMonthlyDebt: income.externalMonthlyDebt,
      newInstallment: vehicle.monthlyPayment,
      maxDtiAllowed: vehicle.maxDtiAllowed,
      source: income.source,
    });
  const later = vehicle && buildLater({ ...input, vehicle });

  const dated = [
    ...(vehicle ? buildVehicleSteps(vehicle, later) : []),
    ...input.financings.map(({ name, monthlyPayment, monthsLeft }) => ({
      month: monthsLeft,
      title: `Otplaćeno: ${name}`,
      text: `Oslobađa se ${money(monthlyPayment)} mesečno. Odmah ih preusmerite u rezervu ili ulaganje, da ne odu na tekuće troškove.`,
    })),
  ].sort((a, b) => a.month - b.month);

  const steps: PlanStep[] = [
    ...buildStepsNow(input, capacity).map((step) => ({
      ...step,
      month: 0,
      when: vehicle ? 'Pre potpisa' : 'Sada',
    })),
    ...dated.map((step) => ({ ...step, when: monthLabel(now, step.month) })),
    {
      month: null,
      when: 'Svake godine',
      title: 'Osvežite plan',
      text: 'Izmenite prihod, dugove i novac na profilu, pa preuzmite nov plan. Kamate, cene i vaše okolnosti se menjaju.',
    },
  ];
  return { today, capacity, steps, later };
}
