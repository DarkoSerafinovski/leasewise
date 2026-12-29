import type { InvestmentProfile } from 'src/common/entities/investment-profile.entity';
import {
  getHorizonMonths,
  getRenewalReason,
  type RenewalReason,
} from 'src/common/finance/risk-quiz';

export type RiskProfileView = InvestmentProfile & {
  /** Do kada novac može zatrebati; `null` kada nema granice ili odgovora. */
  horizonMonths: number | null;
  /** Zašto upitnik treba ponoviti; `null` kada ne treba. */
  renewalReason: RenewalReason | null;
};

export const toRiskProfileView = (
  profile: InvestmentProfile,
): RiskProfileView => ({
  ...profile,
  horizonMonths: getHorizonMonths(profile.horizon),
  renewalReason: getRenewalReason(
    profile.last_test_date,
    profile.loss_capacity,
  ),
});
