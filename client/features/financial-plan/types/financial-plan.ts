/** Deo odgovora `GET /financial-plan` koji strana prikazuje; ostalo je u PDF-u. */
export interface FinancialPlan {
  isCompany: boolean;
  today: {
    monthlyIncome: number | null;
    obligations: number;
    freeMonthly: number | null;
    savings: number | null;
  };
  steps: Array<{
    month: number | null;
    when: string;
    title: string;
    text: string;
  }>;
  /** `null` bez vozila ili bez poznatog prinosa. */
  later: {
    startMoney: number;
    monthlyAmount: number;
    expectedReturnPct: number;
    outcomes: Array<{ years: number; expected: number; expectedToday: number }>;
    /** Od poslednje rate do 15 godina posle nje. */
    byMonth: { saved: number[]; cautious: number[]; expected: number[] };
  } | null;
}
