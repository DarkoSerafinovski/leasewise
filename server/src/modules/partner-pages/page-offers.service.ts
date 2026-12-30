import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AssetType } from 'src/common/entities/asset.entity';
import {
  FinancialProduct,
  ProductType,
} from 'src/common/entities/financial-product.entity';
import type { PartnerPage } from 'src/common/entities/partner-page.entity';
import { resolveContractAnnualRatePct } from 'src/common/finance/loan-math';
import type { PageOffer } from 'src/common/finance/page-offers';
import { In, Not, Repository, type FindOptionsWhere } from 'typeorm';

/** Objavljene ponude za vozila, onako kako ih strana partnera prikazuje. */
@Injectable()
export class PageOffersService {
  constructor(
    @InjectRepository(FinancialProduct)
    private readonly productRepo: Repository<FinancialProduct>,
  ) {}

  /** Kuća uvek prikazuje samo svoje ponude, a salon ponude izabranih kuća. */
  async findForPage(page: PartnerPage): Promise<PageOffer[]> {
    const providerIds = page.provider_id
      ? [page.provider_id]
      : page.offered_provider_ids;
    if (providerIds.length === 0) return [];
    const products = await this.productRepo.find({
      where: { ...this.published(), provider_id: In(providerIds) },
      relations: [
        'provider',
        'conditions',
        'conditions.index_rate_ref',
        'eligibility_rules',
      ],
    });
    return products
      .filter(({ conditions }) => conditions)
      .map(({ id, provider, product_type, conditions, eligibility_rules }) => ({
        id,
        providerName: provider?.name ?? '',
        productType: product_type,
        annualRatePct: resolveContractAnnualRatePct(conditions),
        effectiveRatePct: Number(conditions.effective_interest_rate),
        isVariable: conditions.is_variable,
        processingFeePct: Number(conditions.processing_fee_pct) || 0,
        minDownPaymentPct: Number(conditions.min_down_payment_pct ?? 0),
        maxTenureMonths: Number(conditions.max_tenure_months),
        rules: eligibility_rules ?? [],
      }));
  }

  /** Kuće koje imaju bar jednu objavljenu ponudu za vozila. */
  async findProviders(): Promise<{ id: string; name: string }[]> {
    const products = await this.productRepo.find({
      where: {
        ...this.published(),
        eligibility_rules: { asset_type: AssetType.VEHICLE, is_allowed: true },
      },
      relations: { provider: true, eligibility_rules: true },
    });
    const names = new Map(
      products.flatMap(({ provider }) =>
        provider ? [[provider.id, provider.name] as const] : [],
      ),
    );
    return [...names]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, 'sr'));
  }

  private published(): FindOptionsWhere<FinancialProduct> {
    return {
      is_active: true,
      currency: 'EUR',
      product_type: Not(ProductType.MORTGAGE),
    };
  }
}
