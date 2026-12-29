import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { resolveInvestmentCostRates } from 'src/common/finance/investment-account';
import { resolveContractAnnualRatePct } from 'src/common/finance/loan-math';
import {
  buildRecommendations,
  type Recommendations,
} from 'src/common/finance/recommendations';
import { projectAssetResidualValue } from 'src/common/finance/tco';
import { formatMonths } from 'src/common/text/months';
import { GetAssetDetailsHandler } from 'src/modules/assets/features/get-asset-details/get-asset-details.handler';
import { CalculatePortfolioReturnHandler } from 'src/modules/investments/features/calculatePortfolioReturn/calculate-portfolio-return.handler';
import type { CreateSimulationDto } from '../../dto/create-simulation.dto';
import { RunRiskAnalysisHandler } from '../riskAnalysis/run-risk-analysis.handler';

@Injectable()
export class BuildRecommendationsHandler {
  constructor(
    @InjectRepository(FinancialProduct)
    private readonly productRepo: Repository<FinancialProduct>,
    private readonly getAssetDetails: GetAssetDetailsHandler,
    private readonly calculatePortfolioReturn: CalculatePortfolioReturnHandler,
    private readonly riskAnalysis: RunRiskAnalysisHandler,
  ) {}

  /** Pozivalac je već proverio pristup portfoliju. */
  async execute(input: CreateSimulationDto): Promise<Recommendations | null> {
    const product = await this.productRepo.findOne({
      where: { id: input.financialProductId },
      relations: ['conditions', 'conditions.index_rate_ref'],
    });
    if (!product) throw new EntityNotFoundException('Finansijski proizvod');
    const { conditions } = product;
    if (!conditions) return null;

    const minDownPaymentPct = Number(conditions.min_down_payment_pct ?? 0);
    const maxTenureMonths = Number(conditions.max_tenure_months);
    if (input.downPaymentPercentage < minDownPaymentPct) {
      throw new BusinessValidationException(
        `Potrebno je učešće od najmanje ${minDownPaymentPct}%.`,
      );
    }
    if (input.loanTermMonths > maxTenureMonths) {
      throw new BusinessValidationException(
        `Najduži rok je ${formatMonths(maxTenureMonths)}.`,
      );
    }

    const asset = await this.getAssetDetails.execute(input.assetId);
    const assetPrice = Number(asset.total_price);
    const { expectedAnnualReturn, breakdown } =
      await this.calculatePortfolioReturn.execute(input.portfolioId);

    return buildRecommendations({
      plan: {
        scenario: input.simulationType,
        assetPrice,
        productType: product.product_type,
        annualRatePct: resolveContractAnnualRatePct(conditions),
        processingFeePct: Number(conditions.processing_fee_pct) || 0,
        downPaymentPct: input.downPaymentPercentage,
        months: input.loanTermMonths,
        bufferMonths: input.bufferMonths ?? 3,
        costs: resolveInvestmentCostRates(input.transactionFeePct),
        vehicleValueAt: (month) =>
          projectAssetResidualValue(asset, assetPrice, month),
      },
      minDownPaymentPct,
      maxTenureMonths,
      expectedReturnPct: expectedAnnualReturn,
      ...(await this.riskAnalysis.loadMarketModel(breakdown)),
    });
  }
}
