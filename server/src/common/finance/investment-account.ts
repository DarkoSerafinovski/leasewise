/**
 * Ulaganje sa porezom i provizijom (Srbija, pojednostavljeno).
 *
 * - Provizija se plaća na svaku kupovinu i svaku prodaju.
 * - Porez od 15% plaća se samo na zaradu, i to na deo koji se proda. Nabavna
 *   cena je prosečna, a provizija je ne uvećava (oprezniji obračun).
 * - Ostvaren gubitak umanjuje kasnije oporezive zarade iz istog ulaganja.
 * - Porez se skida odmah pri prodaji. Poreski izuzeci (pojedine obveznice,
 *   dugo držanje hartija) se ne računaju.
 *
 * Ovo je jedino mesto za porez i proviziju na ulaganja: koriste ga simulacije,
 * Monte Carlo, stres testovi i javni kalkulator.
 */
export const CAPITAL_GAINS_TAX_PCT = 15;
export const DEFAULT_TRANSACTION_FEE_PCT = 0.5;
export const MAX_TRANSACTION_FEE_PCT = 5;

export interface InvestmentCostRates {
  taxPct: number;
  /** Provizija na kupovinu i na prodaju, u procentima iznosa. */
  feePct: number;
}

export function resolveInvestmentCostRates(
  transactionFeePct: number = DEFAULT_TRANSACTION_FEE_PCT,
): InvestmentCostRates {
  return { taxPct: CAPITAL_GAINS_TAX_PCT, feePct: transactionFeePct };
}

export class InvestmentAccount {
  /** Tržišna vrednost, pre poreza i provizije na prodaju. */
  value: number;
  earnings = 0;
  taxPaid = 0;
  feesPaid: number;

  private costBasis: number;
  private lossCarried = 0;
  private readonly tax: number;
  private readonly fee: number;

  constructor(amount: number, rates: InvestmentCostRates) {
    this.tax = rates.taxPct / 100;
    this.fee = rates.feePct / 100;
    this.feesPaid = amount * this.fee;
    this.value = amount - this.feesPaid;
    this.costBasis = this.value;
  }

  /** Prinos ispod -100% nije moguć (vrednost ne može postati negativna). */
  grow(rate: number): void {
    if (this.value <= 0) return;
    const gain = this.value * Math.max(rate, -1);
    this.earnings += gain;
    this.value += gain;
  }

  /**
   * Prodaje onoliko koliko treba da posle poreza i provizije ostane `net`.
   * Ako nema dovoljno, prodaje sve. Vraća iznos koji je stvarno dobijen.
   */
  withdraw(net: number): number {
    if (this.value <= 0 || net <= 0) return 0;
    const all = this.netProceeds(this.value);
    if (net >= all) return this.sell(this.value);
    this.sell(this.grossForNet(net));
    return net;
  }

  /** Koliko bi ostalo da se sada sve proda, posle poreza i provizije. */
  get saleValue(): number {
    return this.value > 0 ? this.netProceeds(this.value) : 0;
  }

  liquidate(): number {
    return this.value > 0 ? this.sell(this.value) : 0;
  }

  private gainShare(): number {
    return 1 - this.costBasis / this.value;
  }

  private taxOn(gross: number): number {
    return Math.max(gross * this.gainShare() - this.lossCarried, 0) * this.tax;
  }

  private netProceeds(gross: number): number {
    return gross * (1 - this.fee) - this.taxOn(gross);
  }

  private grossForNet(net: number): number {
    const untaxed = net / (1 - this.fee);
    if (this.taxOn(untaxed) === 0) return untaxed;
    return (
      (net - this.tax * this.lossCarried) /
      (1 - this.fee - this.tax * this.gainShare())
    );
  }

  private sell(gross: number): number {
    const net = this.netProceeds(gross);
    const gain = gross * this.gainShare();
    this.taxPaid += this.taxOn(gross);
    this.feesPaid += gross * this.fee;
    this.lossCarried = Math.max(this.lossCarried - gain, 0);
    this.costBasis *= 1 - gross / this.value;
    this.value = gross >= this.value ? 0 : this.value - gross;
    return net;
  }
}

/**
 * Koliko bi `amount` vredeo posle `months` meseci da je uložen, posle poreza i
 * provizije. Ako ulaganje ne bi ni pokrilo svoje troškove, novac ostaje neuložen.
 */
export function netFutureValue(
  amount: number,
  monthlyRate: number,
  months: number,
  rates: InvestmentCostRates,
): number {
  if (amount <= 0) return 0;
  const account = new InvestmentAccount(amount, rates);
  account.grow(Math.pow(1 + monthlyRate, months) - 1);
  return Math.max(account.liquidate(), amount);
}

/** Isto za jednake mesečne uplate na kraju svakog meseca. */
export function netFutureValueOfMonthlySeries(
  payment: number,
  monthlyRate: number,
  months: number,
  rates: InvestmentCostRates,
): number {
  let total = 0;
  for (let month = 1; month <= months; month++) {
    total += netFutureValue(payment, monthlyRate, months - month, rates);
  }
  return total;
}

/** Porez i provizija jednog ulaganja, za prikaz i čuvanje uz simulaciju. */
export interface InvestmentCosts {
  taxPct: number;
  transactionFeePct: number;
  /** Zarada pre poreza i provizije. */
  grossProfit: number;
  tax: number;
  fees: number;
  /** Zarada posle poreza i provizije. */
  netProfit: number;
}

/** Stanje na kraju meseca (0 = početak). */
export interface InvestmentTimelinePoint {
  month: number;
  /** Tržišna vrednost ulaganja, pre poreza i provizije na prodaju. */
  portfolioValue: number;
  /** Isto, ali posle poreza i provizije kada bi se tog meseca sve prodalo. */
  saleValue: number;
  cashReserve: number;
  /** Zbirno od početka: */
  installmentsPaid: number;
  outOfPocket: number;
  taxAndFees: number;
}
