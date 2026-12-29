import {
  InvestmentAccount,
  netFutureValue,
  type InvestmentCostRates,
  type InvestmentTimelinePoint,
} from './investment-account';

/**
 * Jedna putanja self-funding programa, sa proizvoljnim prinosom po mesecu.
 * Koriste je simulacija, Monte Carlo, stres testovi i javni kalkulator:
 * - prinos se obračunava samo dok na portfoliju ima novca;
 * - na svakih `bufferMonths` meseci (osim poslednjeg) rezerva se dopunjuje
 *   prodajom dela portfolija, a poslednja dopuna pokriva samo preostale rate;
 * - ako portfolio nema dovoljno, manjak plaća korisnik (iz džepa), a
 *   oportunitetni trošak tog novca računa se po očekivanoj mesečnoj stopi;
 * - na kraju se ostatak portfolija prodaje. Svaka kupovina i prodaja nosi porez
 *   i proviziju (`investment-account.ts`).
 */
export interface SelfFundingPathInput {
  /** Iznos namenjen ulaganju u mesecu 0 (glavnica - početna rezerva). */
  initialInvested: number;
  /** Rata za koju se dopunjuje rezerva. */
  monthlyPayment: number;
  loanTermMonths: number;
  bufferMonths: number;
  costs: InvestmentCostRates;
  /** Prinos portfolija u mesecu `month` (1..n), kao decimalni broj (0.01 = 1%). */
  monthlyReturn: (month: number) => number;
  /** Očekivana mesečna stopa za oportunitetni trošak novca doplaćenog iz džepa. */
  opportunityMonthlyRate: number;
  /**
   * Kada je posle poslednje rate, ostatak do tada ostaje uložen i tek onda se
   * prodaje. Podrazumevano se prodaje posle poslednje rate.
   */
  horizonMonths?: number;
  /** Poziva se za mesec 0 i posle svakog meseca; samo za prikaz kroz vreme. */
  onMonth?: (point: InvestmentTimelinePoint) => void;
}

export interface SelfFundingPathResult {
  /** Ostatak portfolija posle poslednje rate, kada se proda i plati porez. */
  finalPortfolioValue: number;
  /** Prvi mesec u kome portfolio nije mogao da dopuni rezervu (null = samoodrživ). */
  depletedMonth: number | null;
  /** Ukupan manjak koji je korisnik doplatio iz džepa. */
  totalShortfall: number;
  /** Zarada pre poreza i provizije (može biti negativna kod padova tržišta). */
  grossEarnings: number;
  tax: number;
  fees: number;
  /** Zarada posle poreza i provizije. */
  portfolioEarnings: number;
  shortfallOpportunityCost: number;
}

/** Razlika koju računari prave u zaokruživanju nije manjak. */
const EPSILON = 1e-6;

export function runSelfFundingPath(
  input: SelfFundingPathInput,
): SelfFundingPathResult {
  const { loanTermMonths: n, bufferMonths, monthlyPayment, onMonth } = input;
  const horizon = Math.max(input.horizonMonths ?? n, n);
  const account = new InvestmentAccount(input.initialInvested, input.costs);
  let cashReserve = monthlyPayment * Math.min(bufferMonths, n);
  let depletedMonth: number | null = null;
  let totalShortfall = 0;
  let shortfallOpportunityCost = 0;

  const report = (month: number) =>
    onMonth?.({
      month,
      portfolioValue: account.value,
      saleValue: account.saleValue,
      cashReserve,
      installmentsPaid: monthlyPayment * month,
      outOfPocket: totalShortfall,
      taxAndFees: account.taxPaid + account.feesPaid,
    });
  report(0);

  for (let month = 1; month <= n; month++) {
    account.grow(input.monthlyReturn(month));
    cashReserve -= monthlyPayment;

    if (month % bufferMonths === 0 && month < n) {
      const needed = monthlyPayment * Math.min(bufferMonths, n - month);
      const shortfall = needed - account.withdraw(needed);
      if (shortfall > EPSILON) {
        depletedMonth ??= month;
        totalShortfall += shortfall;
        shortfallOpportunityCost +=
          netFutureValue(
            shortfall,
            input.opportunityMonthlyRate,
            horizon - month,
            input.costs,
          ) - shortfall;
      }
      cashReserve = needed;
    }
    report(month);
  }

  for (let month = n + 1; month <= horizon; month++) {
    account.grow(input.monthlyReturn(month));
  }

  const finalPortfolioValue = account.liquidate();
  return {
    finalPortfolioValue,
    depletedMonth,
    totalShortfall,
    grossEarnings: account.earnings,
    tax: account.taxPaid,
    fees: account.feesPaid,
    portfolioEarnings: account.earnings - account.taxPaid - account.feesPaid,
    shortfallOpportunityCost,
  };
}
