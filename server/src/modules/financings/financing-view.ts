import type { Financing } from 'src/common/entities/financing.entity';
import { UserRole } from 'src/common/entities/user.entity';
import {
  findBestRefinancing,
  getCurrentDebt,
  getRefinancingLimit,
  type CurrentDebt,
  type RefinancingChoice,
  type RefinancingOffer,
} from 'src/common/finance/refinancing';

/** Kamata na dan unosa, pomerena za promenu indeksa od tada. */
export function getFinancingRatePct(financing: Financing): number {
  const { index_rate: index, index_value: before } = financing;
  const change =
    index && before !== null ? Number(index.current_value) - Number(before) : 0;
  return (
    Math.round(Math.max(Number(financing.annual_rate_pct) + change, 0) * 1000) /
    1000
  );
}

export interface FinancingStatus {
  annualRatePct: number;
  /** `null` kada je sve otplaćeno. */
  current: CurrentDebt | null;
  /** Najviša kamata uz koju se refinansiranje isplati. */
  limitRatePct: number | null;
  best: RefinancingChoice | null;
}

export function getFinancingStatus(
  financing: Financing,
  role: UserRole,
  offers: RefinancingOffer[],
  now: Date,
): FinancingStatus {
  const annualRatePct = getFinancingRatePct(financing);
  const isVariable = financing.index_rate_id !== null;
  const current = getCurrentDebt(
    {
      remainingDebt: Number(financing.remaining_debt),
      monthsLeft: financing.months_left,
      annualRatePct,
      isVariable,
      isCompany: role === UserRole.BUSINESS,
      referenceDate: new Date(financing.reference_date),
    },
    now,
  );
  return {
    annualRatePct,
    current,
    limitRatePct: current && getRefinancingLimit(current),
    best: current && findBestRefinancing(current, isVariable, offers),
  };
}

export function toFinancingView(financing: Financing, status: FinancingStatus) {
  const { index_rate: index } = financing;
  return {
    id: financing.id,
    name: financing.name,
    productType: financing.product_type,
    emailAlerts: financing.email_alerts,
    enteredAt: financing.reference_date,
    index: index && {
      id: index.id,
      name: index.name,
      value: Number(index.current_value),
      valueAtEntry: Number(financing.index_value),
      /** Mesec čiji je prosek, ako je stopa preuzeta sa ECB-a. */
      sourcePeriod: index.source_period,
    },
    ...status,
  };
}
