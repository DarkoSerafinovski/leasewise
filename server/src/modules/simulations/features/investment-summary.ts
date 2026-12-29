import type { EntityManager } from 'typeorm';
import { SimulationResult } from 'src/common/entities/simulation-results.entity';
import type {
  InvestmentCostRates,
  InvestmentCosts,
} from 'src/common/finance/investment-account';
import type { CrisisTest } from 'src/common/finance/crisis-test';
import type { EarlyRepayment } from 'src/common/finance/early-repayment';
import type { WealthTimelinePoint } from 'src/common/finance/wealth-timeline';

/** Nizovi po mesecima, koji se ne učitavaju uz simulaciju (`select: false`). */
export async function loadMonthlyDetails(
  manager: EntityManager,
  resultId: string,
): Promise<{
  investmentTimeline: WealthTimelinePoint[] | null;
  earlyRepayment: EarlyRepayment | null;
  crisisTest: CrisisTest | null;
}> {
  const stored = await manager.findOne(SimulationResult, {
    where: { id: resultId },
    select: ['id', 'investmentTimeline', 'earlyRepayment', 'crisisTest'],
  });
  return {
    investmentTimeline: stored?.investmentTimeline ?? null,
    earlyRepayment: stored?.earlyRepayment ?? null,
    crisisTest: stored?.crisisTest ?? null,
  };
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Zaokružen pregled poreza i provizije uz rezultat simulacije. */
export function buildInvestmentCosts(
  rates: InvestmentCostRates,
  totals: { grossProfit: number; tax: number; fees: number },
): InvestmentCosts {
  return {
    taxPct: rates.taxPct,
    transactionFeePct: rates.feePct,
    grossProfit: round(totals.grossProfit),
    tax: round(totals.tax),
    fees: round(totals.fees),
    netProfit: round(totals.grossProfit - totals.tax - totals.fees),
  };
}

export function roundTimeline(
  timeline: WealthTimelinePoint[],
): WealthTimelinePoint[] {
  return timeline.map((point) => ({
    month: point.month,
    portfolioValue: round(point.portfolioValue),
    saleValue: round(point.saleValue),
    cashReserve: round(point.cashReserve),
    installmentsPaid: round(point.installmentsPaid),
    outOfPocket: round(point.outOfPocket),
    taxAndFees: round(point.taxAndFees),
    vehicleValue:
      point.vehicleValue === null ? null : round(point.vehicleValue),
    cashBuyerMoney: round(point.cashBuyerMoney),
    financedMoney: round(point.financedMoney),
    remainingDebt: round(point.remainingDebt),
  }));
}
