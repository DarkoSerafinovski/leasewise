import { Injectable } from '@nestjs/common';
import type { Simulation } from 'src/common/entities/simulation.entity';
import { UserRole } from 'src/common/entities/user.entity';
import type { BusinessCase } from 'src/common/finance/business-case';
import type { CrisisScenario } from 'src/common/finance/crisis-test';
import {
  buildFinancialPlan,
  type FinancialPlan,
  type PlanVehicle,
} from 'src/common/finance/financial-plan';
import type {
  FinancingComparison,
  FinancingWay,
} from 'src/common/finance/financing-comparison';
import {
  DEFAULT_TRANSACTION_FEE_PCT,
  resolveInvestmentCostRates,
} from 'src/common/finance/investment-account';
import { isRental } from 'src/common/finance/product-installment';
import type { SimulationTaxShield } from 'src/common/finance/simulation-insights.types';
import { assessCreditCapacity } from 'src/common/finance/suitability';
import type { VehicleDebt } from 'src/common/finance/vehicle-debt';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import {
  UserFinancialContextService,
  type UserFinancialContext,
} from 'src/common/user-context/user-financial-context.service';
import { ManageFinancingsHandler } from 'src/modules/financings/features/manageFinancings/manage-financings.handler';
import { CalculatePortfolioReturnHandler } from 'src/modules/investments/features/calculatePortfolioReturn/calculate-portfolio-return.handler';
import { GetSimulationDetailsHandler } from 'src/modules/simulations/features/getSimulationDetails/get-simulation-details.handler';

const WAY_LABELS: Record<FinancingWay, string> = {
  cash: 'kupovina za keš',
  loan: 'kredit',
  financial_lease: 'finansijski lizing',
  operating_lease: 'operativni lizing',
};

export interface PlanView extends FinancialPlan {
  generatedAt: string;
  isCompany: boolean;
  /** Uslovi iz simulacije; `null` kada plan nema vozilo. */
  vehicle: (PlanVehicle & { simulationId: string; savedAt: Date }) | null;
  /** Najteža od proverenih kriza; starije simulacije je nemaju. */
  crisis: Pick<
    CrisisScenario,
    'label' | 'dropPct' | 'advantageVsCash' | 'status'
  > | null;
  /** Samo za firme. */
  business: {
    taxShield: SimulationTaxShield | null;
    case: BusinessCase | null;
  } | null;
}

/**
 * Bolji način od izabranog koji korisnik može da plati: keš samo uz celu cenu,
 * a ostali samo uz ratu do `maxInstallment` (`null` kada prihod nije poznat).
 */
export function findBetterWay(
  comparison: FinancingComparison | null,
  assetPrice: number,
  savings: number | null,
  maxInstallment: number | null,
): PlanVehicle['betterWay'] {
  const chosen = comparison?.ways.find((way) => way.isChosen);
  const best = comparison?.ways.find(({ way, monthlyPayment }) =>
    way === 'cash'
      ? savings !== null && savings >= assetPrice
      : maxInstallment === null || monthlyPayment <= maxInstallment,
  );
  if (!chosen || !best || best.totalAtEnd <= chosen.totalAtEnd) return null;
  return {
    label: WAY_LABELS[best.way],
    difference: best.totalAtEnd - chosen.totalAtEnd,
    vehicleReturned: best.vehicleReturned,
  };
}

function toVehicle(
  simulation: Simulation,
  { income, savings }: Pick<UserFinancialContext, 'income' | 'savings'>,
): PlanVehicle {
  const { result, product, selfFundingProgram: program } = simulation;
  const { tco, comparison } = result;
  const isSelfFunding = simulation.simulationType === 'self_funding';
  const cash = tco?.scenarios.cash;
  const current = isSelfFunding
    ? tco?.scenarios.self_funding
    : tco?.scenarios.financed;
  const { maxAffordableInstallment } = assessCreditCapacity({
    monthlyNetIncome: income.monthlyNetIncome,
    existingMonthlyDebt: income.externalMonthlyDebt,
    newInstallment: Number(result.monthlyPayment),
    maxDtiAllowed: product.max_dti_allowed,
    source: income.source,
  });
  const { vehicleDebt } = result as typeof result & {
    vehicleDebt?: VehicleDebt | null;
  };
  return {
    name: simulation.asset.name,
    isRental: isRental(product.product_type),
    isSelfFunding,
    isFullySelfSustained:
      isSelfFunding && program?.isFullySelfSustained === true,
    depletedMonth: isSelfFunding ? (program?.depletedMonth ?? null) : null,
    assetPrice: Number(result.assetPrice),
    downPayment: Number(result.totalDownPayment),
    processingFee: tco?.processingFee ?? 0,
    monthlyPayment: Number(result.monthlyPayment),
    months: simulation.loanTermMonths,
    holdingCost: tco?.monthlyHoldingCost ?? null,
    valueAtEnd: tco?.residualValue ?? null,
    moneyAtEnd: Number(result.finalPortfolioValue),
    // Ista razlika kao na strani simulacije, sa troškom obrade.
    advantageVsCash:
      cash && current
        ? cash.economicCost - current.economicCost
        : Number(result.netBenefit),
    coveredFromMonth: vehicleDebt?.cautiousCoveredFromMonth ?? null,
    maxDtiAllowed: product.max_dti_allowed,
    betterWay: findBetterWay(
      comparison,
      Number(result.assetPrice),
      savings,
      maxAffordableInstallment,
    ),
  };
}

/** Plan iz sadašnjeg profila, praćenih finansiranja i, po želji, simulacije. */
@Injectable()
export class BuildPlanHandler {
  constructor(
    private readonly userContext: UserFinancialContextService,
    private readonly financings: ManageFinancingsHandler,
    private readonly simulations: GetSimulationDetailsHandler,
    private readonly portfolioReturn: CalculatePortfolioReturnHandler,
  ) {}

  /** Tuđa simulacija je 403, to proverava `GetSimulationDetailsHandler`. */
  async execute(userId: string, simulationId?: string): Promise<PlanView> {
    const [context, tracked, simulation] = await Promise.all([
      this.userContext.load(userId),
      this.financings.findMine(userId),
      simulationId
        ? this.simulations.executeWithTimeline(simulationId, userId)
        : null,
    ]);
    if (!context) throw new EntityNotFoundException('Korisnik', userId);
    if (simulation && !simulation.result) {
      throw new EntityNotFoundException('Rezultat simulacije', simulation.id);
    }

    const isCompany = context.role === UserRole.BUSINESS;
    const now = new Date();
    const vehicle = simulation && toVehicle(simulation, context);
    const plan = buildFinancialPlan({
      now,
      isCompany,
      income: context.income,
      savings: context.savings,
      quiz: !context.profile
        ? 'missing'
        : context.profile.isExpired
          ? 'expired'
          : 'ok',
      vehicle,
      financings: tracked.flatMap(({ name, current, best }) =>
        current
          ? [
              {
                name,
                monthlyPayment: current.monthlyPayment,
                monthsLeft: current.monthsLeft,
                refinancing: best?.isWorthwhile
                  ? {
                      providerName: best.providerName,
                      ratePct: best.annualRatePct,
                      saving: best.saving,
                    }
                  : null,
              },
            ]
          : [],
      ),
      expectedReturnPct: simulation && (await this.getReturnPct(simulation)),
      costs: resolveInvestmentCostRates(
        simulation?.result.investmentCosts?.transactionFeePct ??
          DEFAULT_TRANSACTION_FEE_PCT,
      ),
    });

    const [worst] = [...(simulation?.result.crisisTest?.scenarios ?? [])].sort(
      (a, b) => a.advantageVsCash - b.advantageVsCash,
    );
    return {
      ...plan,
      generatedAt: now.toISOString(),
      isCompany,
      vehicle:
        simulation && vehicle
          ? {
              ...vehicle,
              simulationId: simulation.id,
              savedAt: simulation.createdAt,
            }
          : null,
      crisis: worst
        ? {
            label: worst.label,
            dropPct: worst.dropPct,
            advantageVsCash: worst.advantageVsCash,
            status: worst.status,
          }
        : null,
      business:
        isCompany && simulation
          ? {
              taxShield: simulation.result.taxShield,
              case: simulation.result.businessCase,
            }
          : null,
    };
  }

  /** Prinos iz simulacije; starije ga nemaju, pa se računa iz portfolija. */
  private async getReturnPct({
    result,
    portfolio,
  }: Simulation): Promise<number | null> {
    if (result.recommendations) return result.recommendations.expectedReturnPct;
    if (!portfolio) return null;
    const { expectedAnnualReturn } = await this.portfolioReturn.execute(
      portfolio.id,
    );
    return expectedAnnualReturn;
  }
}
