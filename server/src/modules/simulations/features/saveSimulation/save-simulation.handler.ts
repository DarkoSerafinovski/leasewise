import { describeError } from 'src/common/logging/describe-error';
import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Simulation } from '../../../../common/entities/simulation.entity';
import { CalculateFinancedHandler } from '../calculateWithoutSelfFunding/calculate-financed.handler';
import { CalculateSelfFundingHandler } from '../calculateWithSelfFunding/calculate-self-funding.handler';
import { BuildRecommendationsHandler } from '../recommendations/build-recommendations.handler';
import { CompareWaysHandler } from '../compareWays/compare-ways.handler';
import { SimulationResult } from '../../../../common/entities/simulation-results.entity';
import { SelfFundingProgram } from '../../../../common/entities/self-funding-program.entity';
import {
  CreateSimulationDto,
  SimulationTypeEnum,
} from '../../dto/create-simulation.dto';

@Injectable()
export class SaveSimulationHandler {
  constructor(
    @InjectRepository(Simulation)
    private readonly simulationRepo: Repository<Simulation>,
    private readonly financedCalculator: CalculateFinancedHandler,
    private readonly selfFundedCalculator: CalculateSelfFundingHandler,
    private readonly compareWays: CompareWaysHandler,
    private readonly buildRecommendations: BuildRecommendationsHandler,
  ) {}

  async execute(dto: CreateSimulationDto, userId: string) {
    try {
      const calculationResult =
        dto.simulationType === SimulationTypeEnum.SELF_FUNDING
          ? await this.selfFundedCalculator.execute(dto, userId)
          : await this.financedCalculator.execute(dto, userId);
      const comparison = await this.compareWays.execute(
        dto,
        userId,
        calculationResult,
      );
      const recommendations = await this.buildRecommendations.execute(dto);

      const simulation = this.simulationRepo.create({
        user_id: userId,
        asset_id: dto.assetId,
        financial_product_id: dto.financialProductId,
        portfolio_id: dto.portfolioId,
        down_payment_pct: dto.downPaymentPercentage,
        loanTermMonths: dto.loanTermMonths,
        simulationType: dto.simulationType,
      });

      simulation.result = this.simulationRepo.manager.create(SimulationResult, {
        assetPrice: calculationResult.assetPrice,
        monthlyPayment: calculationResult.monthlyPayment,
        totalDownPayment: calculationResult.totalDownPayment,
        totalInstallmentsPaid: calculationResult.totalInstallmentsPaid,
        totalInterest: calculationResult.totalInterest,
        totalPaidToBank: calculationResult.totalPaidToBank,
        totalOutOfPocket: calculationResult.totalOutOfPocket,
        totalFromInvestments: calculationResult.totalFromInvestments,
        initialPortfolioValue: calculationResult.initialPortfolioValue,
        finalPortfolioValue: calculationResult.finalPortfolioValue,
        portfolioProfit: calculationResult.portfolioProfit,
        netBenefit: calculationResult.netBenefit,
        message: calculationResult.message,
        investmentCosts: calculationResult.investmentCosts,
        investmentTimeline: calculationResult.investmentTimeline,
        earlyRepayment: calculationResult.earlyRepayment,
        crisisTest: calculationResult.crisisTest,
        comparison,
        recommendations,
        tco: calculationResult.tco,
        taxShield: calculationResult.taxShield,
        suitability: calculationResult.suitability,
        businessCase: calculationResult.businessCase,
        riskAnalysis:
          'riskAnalysis' in calculationResult
            ? (calculationResult.riskAnalysis ?? null)
            : null,
      });

      if (
        dto.simulationType === SimulationTypeEnum.SELF_FUNDING &&
        calculationResult.selfFunding
      ) {
        simulation.selfFundingProgram = this.simulationRepo.manager.create(
          SelfFundingProgram,
          {
            bufferMonths: calculationResult.selfFunding.bufferMonths,
            bufferValue: calculationResult.selfFunding.bufferValue,
            isFullySelfSustained:
              calculationResult.selfFunding.isFullySelfSustained,
            depletedMonth: calculationResult.selfFunding.depletedMonth,
          },
        );
      }

      await this.simulationRepo.save(simulation);

      return { success: true, simulationId: simulation.id };
    } catch (error) {
      Logger.error(
        `Greška pri čuvanju simulacije: ${describeError(error)}`,
        'SaveSimulationHandler',
      );
      throw new InternalServerErrorException(
        'Došlo je do greške prilikom čuvanja simulacije.',
      );
    }
  }
}
