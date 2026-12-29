import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Asset, AssetType } from 'src/common/entities/asset.entity';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { Repository } from 'typeorm';
import { GetEligibleProductsFilterDto } from './get-eligible-products-filter.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { calculateAssetTotalPrice } from 'src/common/finance/asset-price';
import { resolveContractAnnualRatePct } from 'src/common/finance/loan-math';
import {
  calculateProductInstallment,
  isRental,
  isRentalFeasible,
} from 'src/common/finance/product-installment';
import { projectAssetResidualValue } from 'src/common/finance/tco';
import {
  findDebtFixes,
  type DebtFixes,
  type FinancingQuote,
} from 'src/common/finance/debt-fixes';
import { assessReadiness, type Readiness } from 'src/common/finance/readiness';
import {
  assessCreditCapacity,
  getDebtTargetPct,
  type DebtZone,
} from 'src/common/finance/suitability';
import {
  UserFinancialContextService,
  type UserFinancialContext,
} from 'src/common/user-context/user-financial-context.service';

/**
 * Procena za prijavljenog korisnika (Korak 2A). null kada korisnik nema
 * evidentiran pozitivan prihod (tada lista radi kao ranije, samo po imovini).
 */
export interface ProductSuitability {
  assumedDownPaymentPct: number;
  assumedTenureMonths: number;
  estimatedMonthlyPayment: number;
  projectedDtiPct: number | null;
  maxDtiAllowedPct: number;
  withinDtiLimit: boolean | null;
  maxAffordableInstallment: number | null;
  debtZone: DebtZone | null;
  cautionDtiPct: number;
  /** Samo za firme: koliko puta zarada pokriva sve rate. */
  dscr: number | null;
  minDscr: number | null;
  /** Šta spušta zaduženost; `null` kada nije potrebno. */
  debtFixes: DebtFixes | null;
  /** Ocena spremnosti za zahtev, sa savetima. */
  readiness: Readiness | null;
}

export type EligibleProduct = FinancialProduct & {
  suitability: ProductSuitability | null;
};

const round = (n: number) => Math.round(n * 100) / 100;

@Injectable()
export class FindEligibleProductsForAssetHandler {
  constructor(
    @InjectRepository(FinancialProduct)
    private readonly productRepo: Repository<FinancialProduct>,
    @InjectRepository(Asset)
    private readonly assetRepo: Repository<Asset>,
    private readonly userContext: UserFinancialContextService,
  ) {}

  async execute(
    assetId: string,
    filters: GetEligibleProductsFilterDto,
    userId?: string,
  ): Promise<EligibleProduct[]> {
    const asset = await this.assetRepo.findOne({
      where: { id: assetId },
      relations: [
        'property',
        'vehicle',
        'assetFeatures',
        // Za procenu vrednosti na kraju, od koje zavisi rata zakupa.
        'marketCategory',
        'maintenances',
        'insurances',
      ],
    });

    if (!asset) {
      throw new EntityNotFoundException('Imovina', assetId);
    }

    // Ista cena kao u simulacijama (base_price + dodatna oprema), da proizvod
    // ne bude podoban za osnovnu cenu, a simulacija rađena za višu ukupnu cenu.
    const assetValue = calculateAssetTotalPrice(asset);

    let assetAge = 0;
    const currentYear = new Date().getFullYear();

    if (asset.asset_type === AssetType.VEHICLE && asset.vehicle) {
      assetAge = currentYear - asset.vehicle.production_year;
    } else if (
      asset.asset_type === AssetType.PROPERTY &&
      asset.property &&
      asset.property.year_built
    ) {
      assetAge = currentYear - asset.property.year_built;
    }

    const query = this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.provider', 'provider')
      .leftJoinAndSelect('product.conditions', 'conditions')
      .leftJoinAndSelect('conditions.index_rate_ref', 'index_rate')
      .leftJoinAndSelect('product.eligibility_rules', 'eligibility_rules')
      .where('product.is_active = :isActive', { isActive: true })
      .andWhere('eligibility_rules.asset_type = :assetType', {
        assetType: asset.asset_type,
      })
      .andWhere('eligibility_rules.is_allowed = :isAllowed', {
        isAllowed: true,
      })
      .andWhere(
        '(eligibility_rules.min_asset_value IS NULL OR eligibility_rules.min_asset_value <= :assetValue)',
        { assetValue },
      )
      .andWhere(
        '(eligibility_rules.max_asset_value IS NULL OR eligibility_rules.max_asset_value >= :assetValue)',
        { assetValue },
      )
      .andWhere(
        '(eligibility_rules.max_asset_age IS NULL OR eligibility_rules.max_asset_age >= :assetAge)',
        { assetAge },
      );

    if (filters.currency) {
      query.andWhere('product.currency = :currency', {
        currency: filters.currency,
      });
    }

    if (filters.providerId) {
      query.andWhere('provider.id = :providerId', {
        providerId: filters.providerId,
      });
    }

    if (filters.productType) {
      query.andWhere('product.product_type = :productType', {
        productType: filters.productType,
      });
    }

    if (filters.maxDownPaymentPct !== undefined) {
      query.andWhere('conditions.min_down_payment_pct <= :maxDownPaymentPct', {
        maxDownPaymentPct: filters.maxDownPaymentPct,
      });
    }

    if (filters.maxTenureMonths !== undefined) {
      query.andWhere('conditions.max_tenure_months >= :maxTenureMonths', {
        maxTenureMonths: filters.maxTenureMonths,
      });
    }

    query.select([
      'product.id',
      'product.product_type',
      'product.currency',
      'product.is_active',
      'product.max_dti_allowed',
      'product.created_at',
      'provider.id',
      'provider.name',
      'provider.logo_url',
      'conditions.id',
      'conditions.nominal_interest_rate',
      'conditions.effective_interest_rate',
      'conditions.max_tenure_months',
      'conditions.min_down_payment_pct',
      'conditions.processing_fee_pct',
      'conditions.is_variable',
      'index_rate.id',
      'index_rate.current_value',
      'eligibility_rules.id',
      'eligibility_rules.asset_type',
      'eligibility_rules.is_allowed',
      'eligibility_rules.min_asset_value',
      'eligibility_rules.max_asset_value',
      'eligibility_rules.max_asset_age',
    ]);

    const products = await query.getMany();

    // Personalizacija po korisniku: bez prihoda (ili bez korisnika) lista ostaje ista.
    const context = userId ? await this.userContext.load(userId) : null;
    const hasIncome = (context?.income.monthlyNetIncome ?? 0) > 0;
    const personalized: EligibleProduct[] = products
      .map((product) => ({
        ...product,
        suitability: this.assessProduct(
          product,
          asset,
          assetValue,
          filters,
          context,
        ),
      }))
      // Zakup koji za ovaj rok ne postoji ni uz najmanje učešće nije ponuda.
      .filter(
        (p) =>
          !hasIncome || !isRental(p.product_type) || p.suitability !== null,
      );
    if (filters.onlyAffordable && hasIncome) {
      return personalized.filter((p) => p.suitability?.withinDtiLimit === true);
    }
    return personalized;
  }

  /** Procena rate i DTI-ja za jedan proizvod; null kada procena nije moguća. */
  private assessProduct(
    product: FinancialProduct,
    asset: Asset,
    assetValue: number,
    filters: GetEligibleProductsFilterDto,
    context: UserFinancialContext | null,
  ): ProductSuitability | null {
    const conditions = product.conditions;
    if (
      !context ||
      !conditions ||
      !((context.income.monthlyNetIncome ?? 0) > 0)
    ) {
      return null;
    }

    const minDown = Number(conditions.min_down_payment_pct ?? 0);
    const maxTenure = Number(conditions.max_tenure_months);
    // Učešće ispod minimuma proizvoda nije dozvoljeno, pa se koristi minimum.
    let downPct = Math.max(filters.downPaymentPct ?? minDown, minDown);
    const tenure = Math.min(filters.tenureMonths ?? maxTenure, maxTenure);
    if (!Number.isInteger(tenure) || tenure < 1) return null;

    const termsFor = (pct: number) => ({
      principal: (assetValue * (100 - pct)) / 100,
      annualRatePct: resolveContractAnnualRatePct(conditions),
      months: tenure,
      residualValue: projectAssetResidualValue(asset, assetValue, tenure),
    });
    if (
      isRental(product.product_type) &&
      !isRentalFeasible(termsFor(downPct))
    ) {
      // Izabrano učešće je veće od celog zakupa, pa se koristi najmanje moguće.
      downPct = minDown;
      if (!isRentalFeasible(termsFor(downPct))) return null;
    }

    const { monthlyPayment: installment } = calculateProductInstallment({
      productType: product.product_type,
      ...termsFor(downPct),
    });
    const capacity = assessCreditCapacity({
      monthlyNetIncome: context.income.monthlyNetIncome,
      existingMonthlyDebt: context.income.externalMonthlyDebt,
      newInstallment: installment,
      maxDtiAllowed: product.max_dti_allowed,
      source: context.income.source,
    });

    const targetDtiPct = getDebtTargetPct(capacity);
    const quote: FinancingQuote = {
      productType: product.product_type,
      assetPrice: assetValue,
      annualRatePct: resolveContractAnnualRatePct(conditions),
      downPaymentPct: downPct,
      months: tenure,
      maxTenureMonths: maxTenure,
      getResidualValue: (months) =>
        projectAssetResidualValue(asset, assetValue, months),
    };

    return {
      assumedDownPaymentPct: downPct,
      assumedTenureMonths: tenure,
      estimatedMonthlyPayment: round(installment),
      projectedDtiPct:
        capacity.projectedDtiPct === null
          ? null
          : round(capacity.projectedDtiPct),
      maxDtiAllowedPct: round(capacity.maxDtiAllowedPct),
      withinDtiLimit: capacity.withinLimit,
      maxAffordableInstallment:
        capacity.maxAffordableInstallment === null
          ? null
          : round(capacity.maxAffordableInstallment),
      debtZone: capacity.zone,
      cautionDtiPct: round(capacity.cautionDtiPct),
      dscr: capacity.dscr,
      minDscr: capacity.minDscr,
      debtFixes:
        targetDtiPct === null
          ? null
          : findDebtFixes({
              quote,
              monthlyNetIncome: context.income.monthlyNetIncome,
              existingMonthlyDebt: context.income.externalMonthlyDebt,
              targetDtiPct,
            }),
      readiness: assessReadiness({
        quote,
        processingFeePct: Number(conditions.processing_fee_pct ?? 0),
        income: context.income,
        maxDtiAllowed: product.max_dti_allowed,
        savings: context.savings,
        employment: context.employment,
        incomeVerified: context.incomeVerified,
      }),
    };
  }
}
