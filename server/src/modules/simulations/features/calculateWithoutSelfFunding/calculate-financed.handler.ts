import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetAssetDetailsHandler } from '../../../assets/features/get-asset-details/get-asset-details.handler';
import { InvestmentPortfolio } from '../../../../common/entities/investment-portfolio.entity';
import { FinancialProduct } from '../../../../common/entities/financial-product.entity';
import { CalculateAmortizationHandler } from 'src/modules/financial-products/features/getFullAnalysis/calculate-amortization.handler';
import { CalculatePortfolioReturnHandler } from 'src/modules/investments/features/calculatePortfolioReturn/calculate-portfolio-return.handler';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';

export interface FinancedSimulationInput {
  assetId: string;
  financialProductId: string;
  portfolioId: string;
  downPaymentPercentage: number;
  loanTermMonths: number;
}

@Injectable()
export class CalculateFinancedHandler {
  constructor(
    private readonly getAssetDetailsHandler: GetAssetDetailsHandler,
    private readonly calculateAmortizationHandler: CalculateAmortizationHandler,
    @InjectRepository(InvestmentPortfolio)
    private readonly portfolioRepo: Repository<InvestmentPortfolio>,
    @InjectRepository(FinancialProduct)
    private readonly financialProductRepo: Repository<FinancialProduct>,
    private readonly calculatePortfolioReturnHandler: CalculatePortfolioReturnHandler,
  ) {}

  async execute(input: FinancedSimulationInput) {
    const financialProduct = await this.financialProductRepo.findOne({
      where: { id: input.financialProductId },
      relations: ['conditions'],
    });

    if (!financialProduct) {
      throw new EntityNotFoundException('Finansijski proizvod');
    }

    const minDownPaymentPct =
      financialProduct.conditions?.min_down_payment_pct ?? 0;

    if (input.downPaymentPercentage < minDownPaymentPct) {
      throw new BusinessValidationException(
        `Uneseno učešće od ${input.downPaymentPercentage}% je ispod minimuma od ${minDownPaymentPct}% koji zahteva ovaj finansijski proizvod.`,
      );
    }

    const asset = await this.getAssetDetailsHandler.execute(input.assetId);
    const assetPrice = Number(asset.total_price);

    const loanTermMonths = input.loanTermMonths;
    const downPayment = (assetPrice * input.downPaymentPercentage) / 100;

    const amortizationResult = await this.calculateAmortizationHandler.execute(
      input.financialProductId,
      {
        assetPrice,
        downPayment,
        loanTermMonths,
      },
    );

    const portfolio = await this.portfolioRepo.findOne({
      where: { id: input.portfolioId },
    });

    if (!portfolio) {
      throw new EntityNotFoundException('Investicioni portfolio');
    }

    const portfolioReturnData =
      await this.calculatePortfolioReturnHandler.execute(input.portfolioId);

    const annualReturnRate = portfolioReturnData.expectedAnnualReturn / 100;

    // Proračun prinosa na portfolio (principal je finansirani iznos, tj. cena - učešće)
    const financedPrincipal = amortizationResult.principal;
    let portfolioValue = financedPrincipal;
    const monthlyReturnRate = annualReturnRate / 12;

    for (let i = 0; i < loanTermMonths; i++) {
      portfolioValue += portfolioValue * monthlyReturnRate;
    }

    // Pomoćni proračuni
    const totalInstallmentsPaid =
      amortizationResult.monthlyPayment * loanTermMonths;
    const totalPaidToBank = downPayment + totalInstallmentsPaid;
    const totalInterest = amortizationResult.totalInterest;

    const totalOutOfPocket = totalPaidToBank;
    const totalFromInvestments = 0;

    const portfolioProfit = portfolioValue - financedPrincipal;
    const netBenefit = portfolioProfit - totalInterest;

    const round = (num: number) => Math.round(num * 100) / 100;
    const roundedNetBenefit = round(netBenefit);

    return {
      assetPrice: round(assetPrice),
      monthlyPayment: round(amortizationResult.monthlyPayment),
      totalDownPayment: round(downPayment),
      totalInstallmentsPaid: round(totalInstallmentsPaid),
      totalInterest: round(totalInterest),
      totalPaidToBank: round(totalPaidToBank),
      totalOutOfPocket: round(totalOutOfPocket),
      totalFromInvestments: round(totalFromInvestments),
      initialPortfolioValue: round(financedPrincipal),
      finalPortfolioValue: round(portfolioValue),
      portfolioProfit: round(portfolioProfit),
      netBenefit: roundedNetBenefit,
      message:
        roundedNetBenefit > 0
          ? `Finansirani scenario je isplativiji za ${roundedNetBenefit} € u odnosu na kupovinu za keš.`
          : `Kupovina za keš je povoljnija u ovom scenariju za ${Math.abs(roundedNetBenefit)} €.`,
      selfFunding: undefined,
    };
  }
}
