import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  FinancialProduct,
  ProductType,
} from 'src/common/entities/financial-product.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import {
  compareWays,
  WAY_PRODUCT_TYPES,
  type ComparedOffer,
  type FinancingComparison,
} from 'src/common/finance/financing-comparison';
import { resolveContractAnnualRatePct } from 'src/common/finance/loan-math';
import {
  calculateProductInstallment,
  isRental,
  isRentalFeasible,
} from 'src/common/finance/product-installment';
import { buildCashPrice } from 'src/common/finance/cash-price';
import type { FinancingPlan } from 'src/common/finance/financing-plan';
import { resolveInvestmentCostRates } from 'src/common/finance/investment-account';
import {
  buildRentalLimit,
  type PurchaseWay,
} from 'src/common/finance/rental-limit';
import {
  calculateMonthlyHoldingCosts,
  projectAssetResidualValue,
} from 'src/common/finance/tco';
import { formatMonths } from 'src/common/text/months';
import { GetAssetDetailsHandler } from 'src/modules/assets/features/get-asset-details/get-asset-details.handler';
import { CalculatePortfolioReturnHandler } from 'src/modules/investments/features/calculatePortfolioReturn/calculate-portfolio-return.handler';
import { FindEligibleProductsForAssetHandler } from 'src/modules/financial-products/features/getEligibleProductsForAsset/find-eligible-products-for-asset.handler';
import {
  SimulationTypeEnum,
  type CreateSimulationDto,
} from '../../dto/create-simulation.dto';
import { CalculateFinancedHandler } from '../calculateWithoutSelfFunding/calculate-financed.handler';
import { CalculateSelfFundingHandler } from '../calculateWithSelfFunding/calculate-self-funding.handler';

type Calculation =
  | Awaited<ReturnType<CalculateFinancedHandler['execute']>>
  | Awaited<ReturnType<CalculateSelfFundingHandler['execute']>>;

/** Uslovi zajednički za sve ponude u poređenju. */
interface CommonTerms {
  principal: number;
  months: number;
  downPaymentPct: number;
  residualValue: number | null;
}

/** Kamata i obrada za ceo rok; po njima se bira ponuda svake vrste. */
function financingCost(product: FinancialProduct, terms: CommonTerms): number {
  const input = {
    productType: product.product_type,
    principal: terms.principal,
    annualRatePct: resolveContractAnnualRatePct(product.conditions),
    months: terms.months,
    residualValue: terms.residualValue,
  };
  // Razlog zašto zakup nije moguć daje obračun, kada na red dođe ta ponuda.
  if (isRental(product.product_type) && !isRentalFeasible(input)) {
    return Number.MAX_VALUE;
  }
  const feePct = Number(product.conditions.processing_fee_pct) || 0;
  return (
    calculateProductInstallment(input).totalInterest +
    (terms.principal * feePct) / 100
  );
}

/** Najpovoljnija ponuda koja prihvata ovo učešće i rok, ili razlog zašto je nema. */
function pickOffer(
  products: FinancialProduct[],
  terms: CommonTerms,
): FinancialProduct | string {
  if (products.length === 0) return 'Nema ponude za ovo vozilo.';

  const inTerm = products.filter(
    ({ conditions }) => Number(conditions.max_tenure_months) >= terms.months,
  );
  if (inTerm.length === 0) {
    const longest = Math.max(
      ...products.map(({ conditions }) => Number(conditions.max_tenure_months)),
    );
    return `Najduži rok je ${formatMonths(longest)}.`;
  }

  const minDown = ({ conditions }: FinancialProduct) =>
    Number(conditions.min_down_payment_pct ?? 0);
  const allowed = inTerm.filter((p) => minDown(p) <= terms.downPaymentPct);
  if (allowed.length === 0) {
    return `Potrebno je učešće od najmanje ${Math.min(...inTerm.map(minDown))}%.`;
  }
  return allowed.reduce((best, product) =>
    financingCost(product, terms) < financingCost(best, terms) ? product : best,
  );
}

@Injectable()
export class CompareWaysHandler {
  constructor(
    @InjectRepository(FinancialProduct)
    private readonly productRepo: Repository<FinancialProduct>,
    private readonly getAssetDetails: GetAssetDetailsHandler,
    private readonly findEligibleProducts: FindEligibleProductsForAssetHandler,
    private readonly financedCalculator: CalculateFinancedHandler,
    private readonly selfFundingCalculator: CalculateSelfFundingHandler,
    private readonly calculatePortfolioReturn: CalculatePortfolioReturnHandler,
  ) {}

  /**
   * @param chosenResult Obračun izabrane ponude, ako već postoji.
   * `null` kada izabrani proizvod nije jedan od načina koji se porede.
   */
  async execute(
    input: CreateSimulationDto,
    userId: string,
    chosenResult?: Calculation,
  ): Promise<FinancingComparison | null> {
    const chosen = await this.productRepo.findOne({
      where: { id: input.financialProductId },
      relations: ['provider', 'conditions', 'conditions.index_rate_ref'],
    });
    if (!chosen) throw new EntityNotFoundException('Finansijski proizvod');
    if (!WAY_PRODUCT_TYPES.some(([, type]) => type === chosen.product_type)) {
      return null;
    }

    const asset = await this.getAssetDetails.execute(input.assetId);
    const assetPrice = Number(asset.total_price);
    const months = input.loanTermMonths;
    const terms: CommonTerms = {
      principal: (assetPrice * (100 - input.downPaymentPercentage)) / 100,
      months,
      downPaymentPct: input.downPaymentPercentage,
      residualValue: projectAssetResidualValue(asset, assetPrice, months),
    };
    const eligible = (
      await this.findEligibleProducts.execute(input.assetId, {})
    ).filter(({ conditions }) => conditions);

    const toPlan = (product: FinancialProduct): FinancingPlan => ({
      scenario: input.simulationType,
      assetPrice,
      productType: product.product_type,
      annualRatePct: resolveContractAnnualRatePct(product.conditions),
      processingFeePct: Number(product.conditions.processing_fee_pct) || 0,
      downPaymentPct: input.downPaymentPercentage,
      months,
      bufferMonths: input.bufferMonths ?? 3,
      costs: resolveInvestmentCostRates(input.transactionFeePct),
      vehicleValueAt: (month) =>
        projectAssetResidualValue(asset, assetPrice, month),
    });
    const purchases: PurchaseWay[] = [{ way: 'cash', plan: null }];
    let rental = {
      ...toPlan(chosen),
      productType: ProductType.OPERATING_LEASE,
    };
    let offerRent: number | null = null;

    const offers: ComparedOffer[] = [];
    const unavailable: FinancingComparison['unavailable'] = [];
    for (const [way, type] of WAY_PRODUCT_TYPES) {
      const isChosen = type === chosen.product_type;
      const product = isChosen
        ? chosen
        : pickOffer(
            eligible.filter((p) => p.product_type === type),
            terms,
          );
      if (typeof product === 'string') {
        unavailable.push({ way, reason: product });
        continue;
      }
      try {
        const result =
          isChosen && chosenResult
            ? chosenResult
            : await this.calculate(input, product.id, userId);
        offers.push({
          way,
          isChosen,
          productId: product.id,
          providerName: product.provider?.name ?? null,
          annualRatePct: resolveContractAnnualRatePct(product.conditions),
          isVariable: product.conditions.is_variable,
          upfront: result.totalDownPayment + result.tco.processingFee,
          monthlyPayment: result.monthlyPayment,
          totalInterest: result.totalInterest,
          vehicleReturned: result.tco.vehicleReturned === true,
          depletedMonth: result.selfFunding?.depletedMonth ?? null,
          taxSavingsVsCash: result.taxShield?.savingsVsCash ?? null,
          end: result.investmentTimeline[result.investmentTimeline.length - 1],
        });
        if (way === 'operating_lease') {
          rental = toPlan(product);
          offerRent = result.monthlyPayment;
        } else {
          purchases.push({ way, plan: toPlan(product) });
        }
      } catch (error) {
        // Greška izabrane ponude je greška zahteva, a za ostale samo razlog.
        if (isChosen || !(error instanceof BusinessValidationException)) {
          throw error;
        }
        unavailable.push({ way, reason: error.message });
      }
    }

    const comparison = compareWays(assetPrice, offers);
    if (!comparison) return null;
    const { expectedAnnualReturn } =
      await this.calculatePortfolioReturn.execute(input.portfolioId);
    return {
      ...comparison,
      unavailable,
      cashPrice: buildCashPrice(purchases, expectedAnnualReturn),
      rentalLimit: buildRentalLimit({
        rental,
        purchases,
        expectedReturnPct: expectedAnnualReturn,
        servicesPerMonth:
          calculateMonthlyHoldingCosts(asset).monthlyInsuranceAndMaintenance,
        offerRent,
      }),
    };
  }

  private calculate(
    input: CreateSimulationDto,
    financialProductId: string,
    userId: string,
  ): Promise<Calculation> {
    const terms = {
      ...input,
      financialProductId,
      // Za poređenje je dovoljan očekivani ishod.
      includeRiskAnalysis: false,
    };
    return input.simulationType === SimulationTypeEnum.SELF_FUNDING
      ? this.selfFundingCalculator.execute(terms, userId)
      : this.financedCalculator.execute(terms, userId);
  }
}
