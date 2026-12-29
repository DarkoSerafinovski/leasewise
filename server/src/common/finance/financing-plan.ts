import type { ProductType } from 'src/common/entities/financial-product.entity';
import {
  InvestmentAccount,
  netFutureValue,
  type InvestmentCostRates,
} from './investment-account';
import {
  calculateProductInstallment,
  type ProductInstallment,
} from './product-installment';
import { runSelfFundingPath } from './self-funding-path';

/**
 * Jedan plan finansiranja, bez čitanja baze: isti račun kao u simulacijama
 * (`CalculateFinancedHandler` i `CalculateSelfFundingHandler`, što proveravaju
 * testovi), ali dovoljno brz da se ponovi za više učešća, rokova i prinosa.
 */
export interface FinancingPlan {
  scenario: 'financed' | 'self_funding';
  assetPrice: number;
  productType: ProductType;
  annualRatePct: number;
  processingFeePct: number;
  downPaymentPct: number;
  months: number;
  /** Samo za self-funding. */
  bufferMonths: number;
  costs: InvestmentCostRates;
  /** Procenjena vrednost vozila posle `month` meseci. */
  vehicleValueAt: (month: number) => number | null;
  /** Zadata zakupnina umesto izračunate; samo za zakup (`rental-limit.ts`). */
  fixedPayment?: number;
}

export interface PlanFigures {
  principal: number;
  upfront: number;
  monthlyPayment: number;
  totalInterest: number;
  /** Vrednost sa kojom se vraća zakupljeno vozilo; inače 0. */
  returnedValue: number;
  processingFee: number;
  /** Novac za prve rate koji se ne ulaže; 0 bez self-fundinga. */
  reserve: number;
  /** Uloženo na početku. */
  invested: number;
}

const toCents = (value: number) => Number(value.toFixed(2));

/** Uz zadatu zakupninu vozilo se vraća po istoj proceni kao u ponudi. */
function getInstallment(
  plan: FinancingPlan,
  principal: number,
): ProductInstallment {
  const residualValue = plan.vehicleValueAt(plan.months);
  if (plan.fixedPayment === undefined) {
    return calculateProductInstallment({
      productType: plan.productType,
      principal,
      annualRatePct: plan.annualRatePct,
      months: plan.months,
      residualValue,
    });
  }
  const returnedValue = residualValue ?? 0;
  return {
    monthlyPayment: plan.fixedPayment,
    totalInterest: plan.fixedPayment * plan.months + returnedValue - principal,
    returnedValue,
  };
}

export function getPlanFigures(plan: FinancingPlan): PlanFigures {
  const downPayment = (plan.assetPrice * plan.downPaymentPct) / 100;
  const principal = plan.assetPrice - downPayment;
  const installment = getInstallment(plan, principal);
  const monthlyPayment = toCents(installment.monthlyPayment);
  const processingFee = (principal * plan.processingFeePct) / 100;
  const reserve =
    plan.scenario === 'self_funding'
      ? monthlyPayment * Math.min(plan.bufferMonths, plan.months)
      : 0;
  return {
    principal,
    upfront: downPayment + processingFee,
    monthlyPayment,
    totalInterest: toCents(installment.totalInterest),
    returnedValue: toCents(installment.returnedValue),
    processingFee,
    reserve,
    invested: principal - reserve,
  };
}

export interface PlanOutcome {
  /** Koliko se ima više (+) ili manje (-) nego uz keš, posle troška obrade. */
  advantageVsCash: number;
  /** Prvi mesec koji portfolio ne pokriva; samo kod self-fundinga. */
  depletedMonth: number | null;
}

/**
 * Ishod uz stalan godišnji prinos. Kada je `horizonMonths` posle poslednje rate,
 * novac do tada ostaje uložen, pa se planovi sa različitim rokom porede istog dana.
 */
export function evaluatePlan(
  plan: FinancingPlan,
  annualReturnPct: number,
  horizonMonths = plan.months,
): PlanOutcome {
  const figures = getPlanFigures(plan);
  const { principal, monthlyPayment, processingFee, returnedValue } = figures;
  const { months, costs } = plan;
  const rate = annualReturnPct / 100 / 12;

  if (plan.scenario === 'self_funding') {
    const path = runSelfFundingPath({
      initialInvested: figures.invested,
      monthlyPayment,
      loanTermMonths: months,
      bufferMonths: plan.bufferMonths,
      costs,
      monthlyReturn: () => rate,
      opportunityMonthlyRate: rate,
      horizonMonths,
    });
    return {
      advantageVsCash:
        path.portfolioEarnings -
        figures.totalInterest -
        path.shortfallOpportunityCost -
        processingFee,
      depletedMonth: path.depletedMonth,
    };
  }

  const investment = new InvestmentAccount(principal, costs);
  for (let month = 1; month <= horizonMonths; month++) investment.grow(rate);
  let installments = 0;
  for (let month = 1; month <= months; month++) {
    installments += netFutureValue(
      monthlyPayment,
      rate,
      horizonMonths - month,
      costs,
    );
  }
  return {
    advantageVsCash:
      investment.liquidate() - installments - returnedValue - processingFee,
    depletedMonth: null,
  };
}
