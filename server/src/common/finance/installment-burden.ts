import type { IncomeAndDebt } from './suitability';

/**
 * Koliki deo plate ide na ratu kroz godine. Rata je ista (osim kod promenljive
 * kamate), a plata može da raste, pa udeo pada.
 *
 * Rast plate niko ne garantuje, zato je prva varijanta uvek bez rasta:
 * - 3%: plata samo prati cene (cilj inflacije NBS do kraja 2028);
 * - 6%: plata raste brže od cena. Naša pretpostavka.
 */
export const SALARY_GROWTH_PCTS = [0, 3, 6];
/** Isti skok kao u stres testu. */
export const RATE_RISE_PP = 2;

export interface InstallmentBurden {
  monthlyIncome: number;
  monthlyPayment: number;
  scenarios: {
    growthPct: number;
    /** Udeo rate u plati po godinama otplate, u %; plata raste jednom godišnje. */
    yearlySharePct: number[];
  }[];
  /** Samo uz promenljivu kamatu: rata i udeo ako kamata poraste odmah. */
  rateRise: {
    ratePp: number;
    monthlyPayment: number;
    sharePct: number;
  } | null;
}

const round = (value: number) => Math.round(value * 100) / 100;

/** `null` za firme, jer im zarada ne raste kao plata, i kada plata nije poznata. */
export function buildInstallmentBurden(input: {
  income: Pick<IncomeAndDebt, 'monthlyNetIncome' | 'source'>;
  monthlyPayment: number;
  months: number;
  /** Rata uz višu kamatu; `null` kada je kamata fiksna. */
  paymentAfterRateRise: number | null;
}): InstallmentBurden | null {
  const { income, monthlyPayment, months, paymentAfterRateRise } = input;
  const salary = income.monthlyNetIncome;
  if (income.source !== 'individual' || salary === null || salary <= 0) {
    return null;
  }
  if (monthlyPayment <= 0) return null;

  const years = Math.ceil(months / 12);
  return {
    monthlyIncome: round(salary),
    monthlyPayment: round(monthlyPayment),
    scenarios: SALARY_GROWTH_PCTS.map((growthPct) => ({
      growthPct,
      yearlySharePct: Array.from({ length: years }, (_, year) =>
        round(
          (monthlyPayment / (salary * Math.pow(1 + growthPct / 100, year))) *
            100,
        ),
      ),
    })),
    rateRise:
      paymentAfterRateRise === null
        ? null
        : {
            ratePp: RATE_RISE_PP,
            monthlyPayment: round(paymentAfterRateRise),
            sharePct: round((paymentAfterRateRise / salary) * 100),
          },
  };
}
