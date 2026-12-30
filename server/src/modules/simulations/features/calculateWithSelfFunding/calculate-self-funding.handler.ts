import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetAssetDetailsHandler } from '../../../assets/features/get-asset-details/get-asset-details.handler';
import { InvestmentPortfolio } from '../../../../common/entities/investment-portfolio.entity';
import { FinancialProduct } from '../../../../common/entities/financial-product.entity';
import { CalculateAmortizationHandler } from 'src/modules/financial-products/features/getFullAnalysis/calculate-amortization.handler';
import { CalculatePortfolioReturnHandler } from 'src/modules/investments/features/calculatePortfolioReturn/calculate-portfolio-return.handler';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { BuildSimulationInsightsHandler } from '../simulationInsights/build-simulation-insights.handler';
import { RunRiskAnalysisHandler } from '../riskAnalysis/run-risk-analysis.handler';
import type { SimulationRiskAnalysis } from 'src/common/finance/simulation-insights.types';
import { projectAssetResidualValue } from 'src/common/finance/tco';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { assertValidTenure } from 'src/common/finance/loan-math';
import {
  resolveInvestmentCostRates,
  type InvestmentTimelinePoint,
} from 'src/common/finance/investment-account';
import { runSelfFundingPath } from 'src/common/finance/self-funding-path';
import { buildEarlyRepayment } from 'src/common/finance/early-repayment';
import { buildVehicleDebt } from 'src/common/finance/vehicle-debt';
import { buildWealthTimeline } from 'src/common/finance/wealth-timeline';
import { ProductType } from 'src/common/entities/financial-product.entity';
import { isRental } from 'src/common/finance/product-installment';
import { buildInvestmentCosts, roundTimeline } from '../investment-summary';

export interface SelfFundingSimulationInput {
  assetId: string;
  financialProductId: string;
  portfolioId: string;
  downPaymentPercentage: number;
  loanTermMonths: number;
  bufferMonths?: number;
  /** Provizija na kupovinu i prodaju ulaganja, u procentima. */
  transactionFeePct?: number;
  /** Samo za firme: prinos sopstvenog posla i mesečna zarada vozila. */
  businessReturnPct?: number;
  vehicleMonthlyIncome?: number;
  /** Korak 2B: Monte Carlo + stres testovi (polje `riskAnalysis` u rezultatu). */
  includeRiskAnalysis?: boolean;
  monteCarloIterations?: number;
  monteCarloSeed?: number;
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
    private readonly buildInsights: BuildSimulationInsightsHandler,
    private readonly runRiskAnalysis: RunRiskAnalysisHandler,
  ) {}

  /** @param userId Korisnik za personalizaciju (vidi CalculateFinancedHandler.execute). */
  async execute(input: SelfFundingSimulationInput, userId?: string) {
    const bufferMonths = input.bufferMonths ?? 3;
    assertValidTenure(input.loanTermMonths);
    // bufferMonths = 0 bi značio da se rate nikad ne plaćaju (month % 0 = NaN).
    if (!Number.isInteger(bufferMonths) || bufferMonths < 1) {
      throw new BusinessValidationException(
        'Keš bafer mora biti ceo broj meseci veći od 0.',
      );
    }

    // 1. Provera finansijskog proizvoda
    const financialProduct = await this.financialProductRepo.findOne({
      where: { id: input.financialProductId },
      relations: ['conditions', 'tax_rules'],
    });

    if (!financialProduct) {
      throw new EntityNotFoundException('Finansijski proizvod');
    }

    const minDownPaymentPct = Number(
      financialProduct.conditions?.min_down_payment_pct ?? 0,
    );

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
        // Potrebna samo za operativni lizing, gde se vozilo vraća.
        residualValue:
          projectAssetResidualValue(asset, assetPrice, loanTermMonths) ??
          undefined,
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
    // Bafer ne može pokrivati više rata nego što ih ukupno ima.
    const initialBufferMonths = Math.min(bufferMonths, loanTermMonths);
    const initialCashBuffer = monthlyPayment * initialBufferMonths;

    if (financedPrincipal < initialCashBuffer) {
      throw new BusinessValidationException(
        `Finansirani iznos od ${financedPrincipal} € nije dovoljan za početni keš bafer od ${bufferMonths} meseci (${initialCashBuffer} €).`,
      );
    }

    const initialInvestedPortfolio = financedPrincipal - initialCashBuffer;

    // 6. Mesečna putanja: ista kao u analizi rizika i javnom kalkulatoru
    const costs = resolveInvestmentCostRates(input.transactionFeePct);
    const timeline: InvestmentTimelinePoint[] = [];
    const path = runSelfFundingPath({
      initialInvested: initialInvestedPortfolio,
      monthlyPayment,
      loanTermMonths,
      bufferMonths,
      costs,
      monthlyReturn: () => monthlyReturnRate,
      opportunityMonthlyRate: monthlyReturnRate,
      onMonth: (point) => timeline.push(point),
    });
    const { depletedMonth } = path;

    // 7. Obračun krajnjih pokazatelja
    const totalInstallmentsPaid = monthlyPayment * loanTermMonths;
    const totalPaidToBank = downPayment + totalInstallmentsPaid;

    const totalOutOfPocket = downPayment + path.totalShortfall;
    const totalFromInvestments = totalInstallmentsPaid - path.totalShortfall;

    // Profit portfolija je zarada posle poreza i provizije.
    // Neto korist u odnosu na kupovinu za keš = zarada portfolija - kamata -
    // izgubljeni prinos na novac doplaćen iz džepa (ista definicija kao u
    // financed scenariju: razlika krajnjeg bogatstva na kraju roka).
    const portfolioProfit = path.portfolioEarnings;
    const grossBenefit = portfolioProfit - totalInterest;
    const netBenefit = grossBenefit - path.shortfallOpportunityCost;

    const round = (num: number) => Math.round(num * 100) / 100;
    const roundedNetBenefit = round(netBenefit);

    // Korak 2A: TCO/rezidualna vrednost, poreski štit i podobnost (nova polja).
    const insights = await this.buildInsights.execute({
      simulationType: 'self_funding',
      userId,
      asset,
      product: financialProduct,
      loanTermMonths,
      principal: financedPrincipal,
      base: {
        assetPrice,
        monthlyPayment: round(monthlyPayment),
        totalPaidToBank: round(totalPaidToBank),
        netBenefit: roundedNetBenefit,
        totalInterest,
        annualRatePct: amortizationResult.annualRate,
      },
      portfolioAllocations: portfolioReturnData.breakdown,
      expectedReturnPct: portfolioReturnData.expectedAnnualReturn,
      costs,
      bufferMonths,
      businessInputs: input,
    });

    // Korak 2B: analiza rizika samo na zahtev, da podrazumevani odgovor ostane isti.
    const riskAnalysis: { riskAnalysis?: SimulationRiskAnalysis } =
      input.includeRiskAnalysis
        ? {
            riskAnalysis: await this.runRiskAnalysis.execute({
              userId,
              portfolioBreakdown: portfolioReturnData.breakdown,
              expectedAnnualReturnPct: portfolioReturnData.expectedAnnualReturn,
              principal: financedPrincipal,
              returnedValue: amortizationResult.returnedValue,
              monthlyPayment,
              annualRatePct: amortizationResult.annualRate,
              isVariableRate: Boolean(financialProduct.conditions?.is_variable),
              loanTermMonths,
              bufferMonths,
              totalInterest,
              costs,
              maxDtiAllowed: financialProduct.max_dti_allowed,
              iterations: input.monteCarloIterations,
              seed: input.monteCarloSeed,
            }),
          }
        : {};

    const investmentTimeline = roundTimeline(
      buildWealthTimeline({
        timeline,
        vehicleValueAt: (month) =>
          projectAssetResidualValue(asset, assetPrice, month),
        principal: financedPrincipal,
        annualRatePct: amortizationResult.annualRate,
        monthlyPayment,
        processingFee: insights.tco.processingFee,
        isRental: isRental(financialProduct.product_type),
        monthlyReturnRate,
        costs,
      }),
    );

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
      finalPortfolioValue: round(path.finalPortfolioValue),
      portfolioProfit: round(portfolioProfit),
      installmentsOpportunityCost: round(path.shortfallOpportunityCost),
      grossBenefit: round(grossBenefit),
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
      investmentCosts: buildInvestmentCosts(costs, {
        grossProfit: path.grossEarnings,
        tax: path.tax,
        fees: path.fees,
      }),
      investmentTimeline,
      vehicleDebt: buildVehicleDebt(
        investmentTimeline,
        isRental(financialProduct.product_type),
      ),
      earlyRepayment: buildEarlyRepayment({
        principal: financedPrincipal,
        annualRatePct: amortizationResult.annualRate,
        monthlyPayment,
        months: loanTermMonths,
        processingFee: insights.tco.processingFee,
        isRental: isRental(financialProduct.product_type),
        isVariable: Boolean(financialProduct.conditions?.is_variable),
        isMortgage: financialProduct.product_type === ProductType.MORTGAGE,
        // Poreska ušteda postoji samo za firme.
        isCompany: insights.taxShield !== null,
        monthlyReturnRate,
        costs,
      }),
      tco: insights.tco,
      taxShield: insights.taxShield,
      suitability: insights.suitability,
      businessCase: insights.businessCase,
      crisisTest: insights.crisisTest,
      ...riskAnalysis,
    };
  }
}
