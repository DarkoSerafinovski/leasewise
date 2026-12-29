import type { ProductType } from 'src/common/entities/financial-product.entity';
import {
  calculateProductInstallment,
  isRental,
  isRentalFeasible,
} from './product-installment';

/**
 * Šta korisnik može da promeni kada je rata prevelika za njegove prihode:
 * najmanje veće učešće, najkraći duži rok, manje postojećih dugova ili
 * jeftinije vozilo. Sve ide preko iste rate kao u ponudama i simulacijama.
 */

const MAX_DOWN_PAYMENT_PCT = 90;
const TERM_STEP = 12;
const MAX_TERM_MONTHS = 84;

export interface FinancingQuote {
  productType: ProductType;
  assetPrice: number;
  annualRatePct: number;
  downPaymentPct: number;
  months: number;
  maxTenureMonths: number;
  /** Procenjena vrednost vozila posle `months`; potrebna samo za zakup. */
  getResidualValue: (months: number) => number | null;
}

export interface TermsFix {
  downPaymentPct: number;
  months: number;
  monthlyPayment: number;
  /** Iznos učešća. */
  downPayment: number;
  /** Koliko je ukupna kamata veća (+) ili manja (-) nego uz izabrane uslove. */
  interestChange: number;
}

export interface DebtFixes {
  /** Udeo prihoda na koji predlozi spuštaju sve rate zajedno. */
  targetDtiPct: number;
  /** Svaki od ova dva je sam dovoljan; `null` kada nije moguć. */
  downPayment: TermsFix | null;
  term: TermsFix | null;
  /** Najduži rok i veće učešće, samo kada nijedno nije dovoljno samo. */
  both: TermsFix | null;
  /** Koliko mesečnih rata treba zatvoriti; `null` ako ni zatvaranje svih ne pomaže. */
  debtToClose: number | null;
  /** Cena vozila uz iste uslove; `null` kada dugovi već prelaze cilj. */
  maxVehiclePrice: number | null;
}

const round = (value: number) => Math.round(value * 100) / 100;

export function getInstallment(
  quote: FinancingQuote,
  downPaymentPct: number,
  months: number,
) {
  const terms = {
    principal: (quote.assetPrice * (100 - downPaymentPct)) / 100,
    annualRatePct: quote.annualRatePct,
    months,
    residualValue: isRental(quote.productType)
      ? quote.getResidualValue(months)
      : null,
  };
  if (isRental(quote.productType) && !isRentalFeasible(terms)) return null;
  return calculateProductInstallment({
    productType: quote.productType,
    ...terms,
  });
}

/** Duži rokovi, po godinu dana, i najduži koji ponuda dozvoljava. */
function getLongerTerms({ months, maxTenureMonths }: FinancingQuote) {
  const max = Math.min(maxTenureMonths, MAX_TERM_MONTHS);
  const terms: number[] = [];
  const first = (Math.floor(months / TERM_STEP) + 1) * TERM_STEP;
  for (let term = first; term < max; term += TERM_STEP) terms.push(term);
  if (max > months) terms.push(max);
  return terms;
}

function getLargerDownPayments({ downPaymentPct }: FinancingQuote) {
  const first = Math.floor(downPaymentPct) + 1;
  return Array.from(
    { length: Math.max(MAX_DOWN_PAYMENT_PCT - first + 1, 0) },
    (_, index) => first + index,
  );
}

/** `null` kada rata već staje u ciljni udeo ili prihod nije pozitivan. */
export function findDebtFixes(params: {
  quote: FinancingQuote;
  monthlyNetIncome: number | null;
  existingMonthlyDebt: number;
  targetDtiPct: number;
}): DebtFixes | null {
  const { quote, existingMonthlyDebt, targetDtiPct } = params;
  const income = params.monthlyNetIncome;
  if (income === null || !(income > 0)) return null;

  const current = getInstallment(quote, quote.downPaymentPct, quote.months);
  if (!current) return null;

  const affordable = (income * targetDtiPct) / 100 - existingMonthlyDebt;
  const excess = current.monthlyPayment - affordable;
  if (excess <= 1e-9) return null;

  const tryTerms = (
    downPaymentPct: number,
    months: number,
  ): TermsFix | null => {
    const plan = getInstallment(quote, downPaymentPct, months);
    if (!plan || plan.monthlyPayment > affordable + 1e-9) return null;
    return {
      downPaymentPct,
      months,
      monthlyPayment: round(plan.monthlyPayment),
      downPayment: round((quote.assetPrice * downPaymentPct) / 100),
      interestChange: round(plan.totalInterest - current.totalInterest),
    };
  };
  const findFirst = <T>(values: T[], check: (value: T) => TermsFix | null) => {
    for (const value of values) {
      const fix = check(value);
      if (fix) return fix;
    }
    return null;
  };

  const downPayments = getLargerDownPayments(quote);
  const longerTerms = getLongerTerms(quote);
  const longest = longerTerms.at(-1);

  const downPayment = findFirst(downPayments, (pct) =>
    tryTerms(pct, quote.months),
  );
  const term = findFirst(longerTerms, (months) =>
    tryTerms(quote.downPaymentPct, months),
  );
  const both =
    downPayment || term || longest === undefined
      ? null
      : findFirst(downPayments, (pct) => tryTerms(pct, longest));

  return {
    targetDtiPct: round(targetDtiPct),
    downPayment,
    term,
    both,
    // Naviše, da zatvaranje baš tolikog iznosa bude dovoljno.
    debtToClose:
      excess <= existingMonthlyDebt ? Math.ceil(excess * 100) / 100 : null,
    // Rata je srazmerna ceni; naniže na stotinu, jer je ovo orijentir.
    maxVehiclePrice:
      affordable > 0
        ? Math.floor(
            (quote.assetPrice * affordable) / current.monthlyPayment / 100,
          ) * 100
        : null,
  };
}

const money = (value: number) =>
  `${Math.round(value).toLocaleString('sr-Latn-RS')} EUR`;

/** Predlozi kao rečenice, za PDF. */
export function describeDebtFixes(fixes: DebtFixes): string[] {
  const { downPayment, term, both, debtToClose, maxVehiclePrice } = fixes;
  const lines: string[] = [];
  if (downPayment) {
    lines.push(
      `Povećajte učešće na ${downPayment.downPaymentPct}% (${money(downPayment.downPayment)}): rata je ${money(downPayment.monthlyPayment)}.`,
    );
  }
  if (term) {
    lines.push(
      `Produžite rok na ${term.months} mes.: rata je ${money(term.monthlyPayment)}, a ukupna kamata je veća za ${money(term.interestChange)}.`,
    );
  }
  if (both) {
    lines.push(
      `Povećajte učešće na ${both.downPaymentPct}% (${money(both.downPayment)}) i rok na ${both.months} mes.: rata je ${money(both.monthlyPayment)}.`,
    );
  }
  if (debtToClose !== null) {
    lines.push(
      `Smanjite postojeće mesečne obaveze za ${money(Math.ceil(debtToClose))}: zatvorite ratu ili smanjite limit kartice i minusa.`,
    );
  }
  if (!downPayment && !term && !both && maxVehiclePrice) {
    lines.push(
      `Izaberite vozilo do oko ${money(maxVehiclePrice)}, uz isto učešće i rok.`,
    );
  }
  return lines;
}
