import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { MarketCorrelation } from 'src/common/entities/market-correlations.entity';
import type { PortfolioReturnBreakdownItem } from 'src/modules/investments/features/calculatePortfolioReturn/calculate-portfolio-return.handler';
import type { InvestmentCostRates } from 'src/common/finance/investment-account';
import {
  runMonteCarlo,
  type MonteCarloInput,
} from 'src/common/finance/monte-carlo';
import { runStressTests } from 'src/common/finance/stress-test';
import type { SimulationRiskAnalysis } from 'src/common/finance/simulation-insights.types';
import { getDebtLimits } from 'src/common/finance/suitability';
import { UserFinancialContextService } from 'src/common/user-context/user-financial-context.service';

export interface RiskAnalysisInput {
  userId?: string;
  portfolioBreakdown: PortfolioReturnBreakdownItem[];
  expectedAnnualReturnPct: number;
  principal: number;
  /** Operativni lizing: vrednost sa kojom se vozilo vraća (inače 0). */
  returnedValue?: number;
  monthlyPayment: number;
  annualRatePct: number;
  isVariableRate: boolean;
  loanTermMonths: number;
  bufferMonths: number;
  totalInterest: number;
  /** Porez i provizija, isti kao u simulaciji. */
  costs: InvestmentCostRates;
  maxDtiAllowed: number | string;
  iterations?: number;
  seed?: number;
}

/**
 * Analiza rizika self-fundinga (Korak 2B): Monte Carlo nad korelacijama i
 * volatilnostima instrumenata portfolija i strukturisani stres testovi.
 * Pozivalac (CalculateSelfFundingHandler) je već proverio pristup portfoliju.
 */
@Injectable()
export class RunRiskAnalysisHandler {
  constructor(
    @InjectRepository(MarketCorrelation)
    private readonly correlationRepo: Repository<MarketCorrelation>,
    private readonly userContext: UserFinancialContextService,
  ) {}

  /** Prinosi, volatilnosti i korelacije instrumenata za Monte Carlo. */
  async loadMarketModel(
    portfolioBreakdown: PortfolioReturnBreakdownItem[],
  ): Promise<Pick<MonteCarloInput, 'instruments' | 'correlations'>> {
    const ids = [...new Set(portfolioBreakdown.map((b) => b.instrument_id))];
    const correlations =
      ids.length > 1
        ? await this.correlationRepo.find({
            where: { instrument_a_id: In(ids), instrument_b_id: In(ids) },
            order: { last_calculated: 'DESC' },
          })
        : [];

    // Baza ne garantuje redosled instrumenata, a od njega zavisi koji slučajni
    // broj dobija koji instrument. Sortiranje čuva pravilo: isti ulazi i seed
    // daju isti rezultat.
    const breakdown = [...portfolioBreakdown].sort((a, b) =>
      a.instrument_id < b.instrument_id ? -1 : 1,
    );

    return {
      instruments: breakdown.map((b) => ({
        id: b.instrument_id,
        allocationPct: Number(b.allocation_pct),
        expectedAnnualReturnPct: Number(b.yield_used),
        annualVolatilityPct: Number(b.standard_deviation),
      })),
      correlations: correlations.map((c) => ({
        a: c.instrument_a_id,
        b: c.instrument_b_id,
        coefficient: Number(c.correlation_coefficient),
      })),
    };
  }

  async execute(input: RiskAnalysisInput): Promise<SimulationRiskAnalysis> {
    const initialBuffer =
      input.monthlyPayment * Math.min(input.bufferMonths, input.loanTermMonths);

    const monteCarlo = runMonteCarlo({
      ...(await this.loadMarketModel(input.portfolioBreakdown)),
      path: {
        initialInvested: input.principal - initialBuffer,
        monthlyPayment: input.monthlyPayment,
        loanTermMonths: input.loanTermMonths,
        bufferMonths: input.bufferMonths,
        costs: input.costs,
      },
      totalInterest: input.totalInterest,
      iterations: input.iterations,
      seed: input.seed,
      fallbackExpectedAnnualReturnPct: input.expectedAnnualReturnPct,
    });

    const context = input.userId
      ? await this.userContext.load(input.userId)
      : null;
    const income = context?.income.monthlyNetIncome ?? null;

    const stressTests = runStressTests({
      principal: input.principal,
      returnedValue: input.returnedValue,
      monthlyPayment: input.monthlyPayment,
      annualRatePct: input.annualRatePct,
      isVariableRate: input.isVariableRate,
      loanTermMonths: input.loanTermMonths,
      bufferMonths: input.bufferMonths,
      costs: input.costs,
      expectedAnnualReturnPct: input.expectedAnnualReturnPct,
      income:
        context && income !== null && income > 0
          ? {
              monthlyNetIncome: income,
              existingMonthlyDebt: context.income.externalMonthlyDebt,
              maxDtiAllowed:
                getDebtLimits(context.income.source, input.maxDtiAllowed)
                  .maxPct / 100,
              isBusiness: context.income.source === 'business',
            }
          : null,
    });

    return { monteCarlo, stressTests };
  }
}
