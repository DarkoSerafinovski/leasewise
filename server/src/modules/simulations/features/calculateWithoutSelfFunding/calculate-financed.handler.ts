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
import { projectAssetResidualValue } from 'src/common/finance/tco';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { assertValidTenure } from 'src/common/finance/loan-math';
import {
  InvestmentAccount,
  netFutureValueOfMonthlySeries,
  resolveInvestmentCostRates,
  type InvestmentTimelinePoint,
} from 'src/common/finance/investment-account';
import { buildEarlyRepayment } from 'src/common/finance/early-repayment';
import { buildVehicleDebt } from 'src/common/finance/vehicle-debt';
import { buildWealthTimeline } from 'src/common/finance/wealth-timeline';
import { ProductType } from 'src/common/entities/financial-product.entity';
import { isRental } from 'src/common/finance/product-installment';
import { buildInvestmentCosts, roundTimeline } from '../investment-summary';

export interface FinancedSimulationInput {
  assetId: string;
  financialProductId: string;
  portfolioId: string;
  downPaymentPercentage: number;
  loanTermMonths: number;
  /** Provizija na kupovinu i prodaju ulaganja, u procentima. */
  transactionFeePct?: number;
  /** Samo za firme: prinos sopstvenog posla i mesečna zarada vozila. */
  businessReturnPct?: number;
  vehicleMonthlyIncome?: number;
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
    private readonly buildInsights: BuildSimulationInsightsHandler,
  ) {}

  /**
   * @param userId Korisnik za personalizaciju (DTI, profil, poreski štit). Bez njega
   * `suitability` ima status `unknown`, a `taxShield` je null (ranije ponašanje).
   */
  async execute(input: FinancedSimulationInput, userId?: string) {
    const financialProduct = await this.financialProductRepo.findOne({
      where: { id: input.financialProductId },
      relations: ['conditions', 'tax_rules'],
    });

    if (!financialProduct) {
      throw new EntityNotFoundException('Finansijski proizvod');
    }

    assertValidTenure(input.loanTermMonths);

    const minDownPaymentPct = Number(
      financialProduct.conditions?.min_down_payment_pct ?? 0,
    );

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
        // Potrebna samo za operativni lizing, gde se vozilo vraća.
        residualValue:
          projectAssetResidualValue(asset, assetPrice, loanTermMonths) ??
          undefined,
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

    // Obračun prema kupovini za keš (poređenje krajnjeg bogatstva na kraju roka):
    // - Finansirano: finansirani iznos (cena - učešće) ostaje uložen i raste
    //   po stopi portfolija, a rate se plaćaju iz džepa.
    // - Keš: finansirani iznos se odmah daje prodavcu, ali bi se novac koji
    //   bi išao na rate svakog meseca ulagao po istoj stopi.
    // Neto korist = FV(uloženog iznosa) - FV(niza rata). Raniji obračun
    // (profit portfolija - kamata) je zanemarivao izgubljeni prinos na rate,
    // pa je korist bila naduvana. Ta vrednost ostaje u `grossBenefit`.
    // Oba ulaganja plaćaju porez na zaradu i proviziju i prodaju se na kraju roka.
    // Kod operativnog lizinga se vozilo vraća, pa kupac za keš na kraju ima i
    // vrednost vozila: ona se oduzima od koristi (`returnedValue`).
    const financedPrincipal = amortizationResult.principal;
    const monthlyReturnRate = annualReturnRate / 12;

    // Pomoćni proračuni
    const monthlyPayment = amortizationResult.monthlyPayment;
    const costs = resolveInvestmentCostRates(input.transactionFeePct);
    const investment = new InvestmentAccount(financedPrincipal, costs);
    const timeline: InvestmentTimelinePoint[] = [];
    for (let month = 0; month <= loanTermMonths; month++) {
      if (month > 0) investment.grow(monthlyReturnRate);
      timeline.push({
        month,
        portfolioValue: investment.value,
        saleValue: investment.saleValue,
        cashReserve: 0,
        installmentsPaid: monthlyPayment * month,
        outOfPocket: monthlyPayment * month,
        taxAndFees: investment.feesPaid,
      });
    }
    const portfolioValue = investment.liquidate();

    const totalInstallmentsPaid = monthlyPayment * loanTermMonths;
    const totalPaidToBank = downPayment + totalInstallmentsPaid;
    const totalInterest = amortizationResult.totalInterest;

    const totalOutOfPocket = totalPaidToBank;
    const totalFromInvestments = 0;

    const portfolioProfit = portfolioValue - financedPrincipal;
    const installmentsFutureValue = netFutureValueOfMonthlySeries(
      monthlyPayment,
      monthlyReturnRate,
      loanTermMonths,
      costs,
    );
    const installmentsOpportunityCost =
      installmentsFutureValue - totalInstallmentsPaid;
    const grossBenefit = portfolioProfit - totalInterest;
    const netBenefit =
      portfolioValue -
      installmentsFutureValue -
      amortizationResult.returnedValue;

    const round = (num: number) => Math.round(num * 100) / 100;
    const roundedNetBenefit = round(netBenefit);

    // Korak 2A: TCO/rezidualna vrednost, poreski štit i podobnost (nova polja).
    const insights = await this.buildInsights.execute({
      simulationType: 'financed',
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
      bufferMonths: 0,
      businessInputs: input,
    });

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
      installmentsOpportunityCost: round(installmentsOpportunityCost),
      grossBenefit: round(grossBenefit),
      netBenefit: roundedNetBenefit,
      message:
        roundedNetBenefit > 0
          ? `Finansirani scenario je isplativiji za ${roundedNetBenefit} € u odnosu na kupovinu za keš.`
          : `Kupovina za keš je povoljnija u ovom scenariju za ${Math.abs(roundedNetBenefit)} €.`,
      selfFunding: undefined,
      investmentCosts: buildInvestmentCosts(costs, {
        grossProfit: investment.earnings,
        tax: investment.taxPaid,
        fees: investment.feesPaid,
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
    };
  }
}
