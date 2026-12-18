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

export interface SelfFundingSimulationInput {
  assetId: string;
  financialProductId: string;
  portfolioId: string;
  downPaymentPercentage: number;
  loanTermMonths: number;
  bufferMonths?: number;
}

@Injectable()
export class CalculateSelfFundingHandler {
  constructor(
    private readonly getAssetDetailsHandler: GetAssetDetailsHandler,
    private readonly calculateAmortizationHandler: CalculateAmortizationHandler,
    @InjectRepository(InvestmentPortfolio)
    private readonly portfolioRepo: Repository<InvestmentPortfolio>,
    @InjectRepository(FinancialProduct)
    private readonly financialProductRepo: Repository<FinancialProduct>,
    private readonly calculatePortfolioReturnHandler: CalculatePortfolioReturnHandler,
  ) {}

  async execute(input: SelfFundingSimulationInput) {
    const bufferMonths = input.bufferMonths ?? 3;

    // 1. Provera finansijskog proizvoda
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
        `Uneseno učešće od ${input.downPaymentPercentage}% je ispod minimuma od ${minDownPaymentPct}% koji zahteva ovaj proizvod.`,
      );
    }

    // 2. Detalji o imovini
    const asset = await this.getAssetDetailsHandler.execute(input.assetId);
    const assetPrice = Number(asset.total_price);
    const loanTermMonths = input.loanTermMonths;
    const downPayment = (assetPrice * input.downPaymentPercentage) / 100;

    // 3. Amortizacija
    const amortizationResult = await this.calculateAmortizationHandler.execute(
      input.financialProductId,
      {
        assetPrice,
        downPayment,
        loanTermMonths,
      },
    );

    const monthlyPayment = amortizationResult.monthlyPayment;
    const totalInterest = amortizationResult.totalInterest;

    // 4. Provera portfolija
    const portfolio = await this.portfolioRepo.findOne({
      where: { id: input.portfolioId },
    });

    if (!portfolio) {
      throw new EntityNotFoundException('Investicioni portfolio');
    }

    const portfolioReturnData =
      await this.calculatePortfolioReturnHandler.execute(input.portfolioId);

    const annualReturnRate = portfolioReturnData.expectedAnnualReturn / 100;
    const monthlyReturnRate = annualReturnRate / 12;

    // 5. Inicijalna alokacija kapitala (Mesec 0)
    const financedPrincipal = amortizationResult.principal;
    const initialCashBuffer = monthlyPayment * bufferMonths;

    if (financedPrincipal < initialCashBuffer) {
      throw new BusinessValidationException(
        `Finansirani iznos od ${financedPrincipal} € nije dovoljan za početni keš bafer od ${bufferMonths} meseci (${initialCashBuffer} €).`,
      );
    }

    const initialInvestedPortfolio = financedPrincipal - initialCashBuffer;
    let portfolioValue = initialInvestedPortfolio;

    let depletedMonth: number | null = null;
    let totalOutOfPocketExtra = 0;
    let totalPortfolioInterestEarned = 0;

    // 6. Mesečna simulacija
    for (let month = 1; month <= loanTermMonths; month++) {
      // Obračun mesečnog prinosa SAMO ako na portfoliju ima novca
      if (portfolioValue > 0) {
        const monthlyGain = portfolioValue * monthlyReturnRate;
        totalPortfolioInterestEarned += monthlyGain;
        portfolioValue += monthlyGain;
      }

      // Plaćanje tekuće rate iz bafera

      // Kada se bafer isprazni (svakih bufferMonths meseci)
      if (month % bufferMonths === 0 && month < loanTermMonths) {
        const neededForBuffer = monthlyPayment * bufferMonths;

        if (portfolioValue >= neededForBuffer) {
          // Portfolio ima dovoljno za novu punu dopunu bafera
          portfolioValue -= neededForBuffer;
        } else {
          // PORTFOLIO PADA NA 0! Nema dovoljno novca za kompletan bafer.
          if (depletedMonth === null) {
            depletedMonth = month; // Zabeleži prvi mesec pucanja
          }

          const availableInPortfolio = portfolioValue;
          portfolioValue = 0; // Praznimo portfolio do kraja

          // Koliko nedostaje do punog bafera za naredne mesece
          const shortfallForBuffer = neededForBuffer - availableInPortfolio;
          totalOutOfPocketExtra += shortfallForBuffer;
        }
      }
    }

    // 7. Obračun krajnjih pokazatelja
    const totalInstallmentsPaid = monthlyPayment * loanTermMonths;
    const totalPaidToBank = downPayment + totalInstallmentsPaid;

    const totalOutOfPocket = downPayment + totalOutOfPocketExtra;
    const totalFromInvestments = totalInstallmentsPaid - totalOutOfPocketExtra;

    // Profit portfolija je čista akumulirana zarada/kamata iz investicija
    const portfolioProfit = totalPortfolioInterestEarned;
    const netBenefit = portfolioProfit - totalInterest;

    const round = (num: number) => Math.round(num * 100) / 100;
    const roundedNetBenefit = round(netBenefit);

    return {
      assetPrice: round(assetPrice),
      monthlyPayment: round(monthlyPayment),
      totalDownPayment: round(downPayment),
      totalInstallmentsPaid: round(totalInstallmentsPaid),
      totalInterest: round(totalInterest),
      totalPaidToBank: round(totalPaidToBank),
      totalOutOfPocket: round(totalOutOfPocket),
      totalFromInvestments: round(totalFromInvestments),
      initialPortfolioValue: initialInvestedPortfolio,
      finalPortfolioValue: round(portfolioValue),
      portfolioProfit: round(portfolioProfit),
      netBenefit: roundedNetBenefit,
      message:
        roundedNetBenefit > 0
          ? `Self-funding scenario je isplativiji za ${roundedNetBenefit} € u odnosu na kupovinu za keš.`
          : `Kupovina za keš je povoljnija u ovom scenariju za ${Math.abs(roundedNetBenefit)} €.`,
      selfFunding: {
        bufferMonths,
        bufferValue: round(initialCashBuffer),
        isFullySelfSustained: depletedMonth === null,
        depletedMonth,
      },
    };
  }
}
