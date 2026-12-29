import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Asset, AssetType } from 'src/common/entities/asset.entity';
import {
  FinancialProduct,
  ProductType,
} from 'src/common/entities/financial-product.entity';
import { InsuranceType } from 'src/common/entities/insurance.entity';
import type { ProductEligibility } from 'src/common/entities/product-eligibility.entity';
import {
  assessAffordability,
  savingsPerInstallmentEuro,
  type AffordabilityOffer,
  type AffordabilityStatus,
  type VehicleAffordability,
} from 'src/common/finance/affordability';
import { calculateAssetTotalPrice } from 'src/common/finance/asset-price';
import { resolveContractAnnualRatePct } from 'src/common/finance/loan-math';
import { assessCreditCapacity } from 'src/common/finance/suitability';
import {
  calculateMonthlyHoldingCosts,
  projectAssetResidualValue,
} from 'src/common/finance/tco';
import type { SimilarVehicle } from '../findSimilarVehicles/find-similar-vehicles.handler';
import type { FindAffordableVehiclesDto } from './find-affordable-vehicles.dto';

/** Ruta je javna, pa se vraća samo ono što kartica prikazuje. */
export type AffordableVehicle = SimilarVehicle &
  VehicleAffordability & {
    /** Bez kaska su troškovi držanja niži nego kod ostalih vozila. */
    hasKasko: boolean;
  };

const STATUS_ORDER: AffordabilityStatus[] = [
  'self_funded',
  'with_contribution',
  'cash_only',
  'out_of_reach',
];

/** Isto pravilo kao u upitu `FindEligibleProductsForAssetHandler`. */
function isEligible(
  rules: ProductEligibility[],
  price: number,
  age: number,
): boolean {
  return rules.some(
    (rule) =>
      rule.asset_type === AssetType.VEHICLE &&
      rule.is_allowed &&
      Number(rule.min_asset_value ?? 0) <= price &&
      Number(rule.max_asset_value ?? Infinity) >= price &&
      Number(rule.max_asset_age ?? Infinity) >= age,
  );
}

@Injectable()
export class FindAffordableVehiclesHandler {
  constructor(
    @InjectRepository(Asset)
    private readonly assetRepo: Repository<Asset>,
    @InjectRepository(FinancialProduct)
    private readonly productRepo: Repository<FinancialProduct>,
  ) {}

  async execute(dto: FindAffordableVehiclesDto): Promise<AffordableVehicle[]> {
    const [assets, products] = await Promise.all([
      this.assetRepo.find({
        where: { asset_type: AssetType.VEHICLE, currency: 'EUR' },
        relations: [
          'vehicle',
          'assetFeatures',
          'marketCategory',
          'maintenances',
          'insurances',
        ],
      }),
      this.productRepo.find({
        where: {
          is_active: true,
          currency: 'EUR',
          product_type: In([
            ProductType.CASH_LOAN,
            ProductType.FINANCIAL_LEASE,
            ProductType.OPERATING_LEASE,
          ]),
        },
        relations: [
          'provider',
          'conditions',
          'conditions.index_rate_ref',
          'eligibility_rules',
        ],
      }),
    ]);

    const offers = products
      .filter(({ conditions }) => conditions)
      .map((product) => ({
        rules: product.eligibility_rules ?? [],
        offer: {
          productId: product.id,
          productType: product.product_type,
          providerName: product.provider?.name ?? null,
          annualRatePct: resolveContractAnnualRatePct(product.conditions),
          processingFeePct: Number(product.conditions.processing_fee_pct) || 0,
          minDownPaymentPct: Number(
            product.conditions.min_down_payment_pct ?? 0,
          ),
          maxTenureMonths: Number(product.conditions.max_tenure_months),
          maxInstallment: assessCreditCapacity({
            monthlyNetIncome: dto.monthlyIncome || null,
            existingMonthlyDebt: dto.monthlyDebt ?? 0,
            newInstallment: 0,
            maxDtiAllowed: product.max_dti_allowed,
            source: dto.isBusiness ? 'business' : 'individual',
          }).maxAffordableInstallment,
        } satisfies AffordabilityOffer,
      }));
    const perEuro = savingsPerInstallmentEuro(dto.months, dto.annualReturnPct);
    const currentYear = new Date().getFullYear();

    return assets
      .flatMap((asset): AffordableVehicle[] => {
        const { vehicle } = asset;
        if (!vehicle) return [];
        const price = calculateAssetTotalPrice(asset);
        const age = currentYear - vehicle.production_year;
        const { asset_id, make, model, production_year, fuel_type, body_type } =
          vehicle;
        return [
          {
            id: asset.id,
            total_price: price,
            currency: asset.currency,
            vehicle: {
              asset_id,
              make,
              model,
              production_year,
              fuel_type,
              body_type,
            },
            hasKasko: (asset.insurances ?? []).some(
              ({ insurance_type }) => insurance_type === InsuranceType.KASKO,
            ),
            ...assessAffordability(
              {
                price,
                holdingMonthly:
                  calculateMonthlyHoldingCosts(asset).monthlyTotal,
                vehicleValueAt: (month) =>
                  projectAssetResidualValue(asset, price, month),
              },
              offers
                .filter(({ rules }) => isEligible(rules, price, age))
                .map(({ offer }) => offer),
              dto,
              perEuro,
            ),
          },
        ];
      })
      .sort(
        (a, b) =>
          STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
          // Najbolje što može je prvo, a od nedostižnih ono najbliže.
          (a.status === 'out_of_reach'
            ? a.total_price - b.total_price
            : b.total_price - a.total_price),
      );
  }
}
