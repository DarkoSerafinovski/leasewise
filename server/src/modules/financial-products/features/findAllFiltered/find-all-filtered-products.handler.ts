import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { Repository } from 'typeorm';
import { AdminProductFilterDto } from './admin-product-filter.dto';

@Injectable()
export class FindAllFilteredProductsHandler {
  constructor(
    @InjectRepository(FinancialProduct)
    private readonly productRepo: Repository<FinancialProduct>,
  ) {}

  async execute(filters: AdminProductFilterDto): Promise<FinancialProduct[]> {
    const query = this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.provider', 'provider')
      .leftJoinAndSelect('product.conditions', 'conditions')
      .leftJoinAndSelect('product.eligibility_rules', 'eligibility_rules')
      .select([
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
      ]);

    if (filters.product_type) {
      query.andWhere('product.product_type = :product_type', {
        product_type: filters.product_type,
      });
    }

    if (filters.is_active !== undefined) {
      query.andWhere('product.is_active = :is_active', {
        is_active: filters.is_active,
      });
    }

    if (filters.asset_type) {
      query.andWhere('eligibility_rules.asset_type = :asset_type', {
        asset_type: filters.asset_type,
      });
    }

    if (filters.provider_id) {
      query.andWhere('provider.id = :provider_id', {
        provider_id: filters.provider_id,
      });
    }

    query.orderBy('product.created_at', 'DESC');

    return await query.getMany();
  }
}
