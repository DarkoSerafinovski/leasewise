import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AssetType } from 'src/common/entities/asset.entity';
import {
  FinancialProduct,
  ProductType,
} from 'src/common/entities/financial-product.entity';
import { resolveContractAnnualRatePct } from 'src/common/finance/loan-math';
import type { RefinancingOffer } from 'src/common/finance/refinancing';

const toAmount = (value: number | string | null | undefined) =>
  value == null ? null : Number(value);

/**
 * Ponude kojima postojeći dug može da se zatvori: krediti bez učešća. Lizing se
 * ugovara za kupovinu vozila, pa ne dolazi u obzir.
 */
@Injectable()
export class RefinancingOffersService {
  constructor(
    @InjectRepository(FinancialProduct)
    private readonly productRepo: Repository<FinancialProduct>,
  ) {}

  async load(): Promise<RefinancingOffer[]> {
    const products = await this.productRepo.find({
      where: {
        is_active: true,
        product_type: ProductType.CASH_LOAN,
        currency: 'EUR',
      },
      relations: [
        'provider',
        'conditions',
        'conditions.index_rate_ref',
        'eligibility_rules',
      ],
    });
    return products.flatMap((product): RefinancingOffer[] => {
      const { conditions } = product;
      const rule = product.eligibility_rules?.find(
        (r) => r.asset_type === AssetType.VEHICLE && r.is_allowed,
      );
      if (!conditions || !rule || Number(conditions.min_down_payment_pct) > 0) {
        return [];
      }
      return [
        {
          productId: product.id,
          providerName: product.provider?.name ?? 'Banka',
          annualRatePct: resolveContractAnnualRatePct(conditions),
          isVariable: conditions.is_variable,
          processingFeePct: Number(conditions.processing_fee_pct) || 0,
          maxMonths: conditions.max_tenure_months,
          minAmount: toAmount(rule.min_asset_value),
          maxAmount: toAmount(rule.max_asset_value),
        },
      ];
    });
  }
}
