import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Asset, AssetType } from 'src/common/entities/asset.entity';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { Repository } from 'typeorm';
import { GetEligibleProductsFilterDto } from './get-eligible-products-filter.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

@Injectable()
export class FindEligibleProductsForAssetHandler {
  constructor(
    @InjectRepository(FinancialProduct)
    private readonly productRepo: Repository<FinancialProduct>,
    @InjectRepository(Asset)
    private readonly assetRepo: Repository<Asset>,
  ) {}

  async execute(assetId: string, filters: GetEligibleProductsFilterDto) {
    const asset = await this.assetRepo.findOne({
      where: { id: assetId },
      relations: ['property', 'vehicle'],
    });

    if (!asset) {
      throw new EntityNotFoundException('Imovina', assetId);
    }

    const assetValue = Number(asset.base_price);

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
      'product.created_at',
      'provider.id',
      'provider.name',
      'provider.logo_url',
      'conditions.id',
      'conditions.nominal_interest_rate',
      'conditions.effective_interest_rate',
      'conditions.max_tenure_months',
      'conditions.min_down_payment_pct',
      'eligibility_rules.id',
      'eligibility_rules.asset_type',
      'eligibility_rules.is_allowed',
      'eligibility_rules.min_asset_value',
      'eligibility_rules.max_asset_value',
      'eligibility_rules.max_asset_age',
    ]);

    return await query.getMany();
  }
}
