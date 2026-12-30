import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  FinancialProduct,
  ProductType,
} from 'src/common/entities/financial-product.entity';
import { CLOSED_STATUSES, Inquiry } from 'src/common/entities/inquiry.entity';
import { User, UserRole } from 'src/common/entities/user.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';
import { resolveContractAnnualRatePct } from 'src/common/finance/loan-math';
import { calculateProductInstallment } from 'src/common/finance/product-installment';
import { projectAssetResidualValue } from 'src/common/finance/tco';
import { formatMonths } from 'src/common/text/months';
import { UserFinancialContextService } from 'src/common/user-context/user-financial-context.service';
import { GetAssetDetailsHandler } from 'src/modules/assets/features/get-asset-details/get-asset-details.handler';
import { FindEligibleProductsForAssetHandler } from 'src/modules/financial-products/features/getEligibleProductsForAsset/find-eligible-products-for-asset.handler';
import { In, IsNull, Not, Repository } from 'typeorm';
import {
  buildInquiryContent,
  toSharedData,
  type InquiryContent,
  type OfferFacts,
} from '../../inquiry-content';
import { InquiryNotifier } from '../../inquiry-notifier.service';
import type { CreateInquiryDto, InquiryTermsDto } from './inquiry.dto';

/** Da jedan nalog ne zatrpa kuće upitima. */
export const MAX_OPEN_INQUIRIES = 10;

interface PreparedInquiry {
  content: InquiryContent;
  offer: OfferFacts;
  providerId: string;
}

@Injectable()
export class ManageInquiriesHandler {
  constructor(
    @InjectRepository(Inquiry)
    private readonly inquiryRepo: Repository<Inquiry>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    private readonly getAssetDetails: GetAssetDetailsHandler,
    private readonly findEligibleProducts: FindEligibleProductsForAssetHandler,
    private readonly userContext: UserFinancialContextService,
    private readonly notifier: InquiryNotifier,
  ) {}

  /** Kuće koje imaju bar jedan uključen nalog, pa upit ima ko da pročita. */
  async findReceivingProviderIds(): Promise<string[]> {
    const rows = await this.userRepo
      .createQueryBuilder('user')
      .select('DISTINCT user.provider_id', 'id')
      .where('user.role = :role', { role: UserRole.PARTNER })
      .andWhere('user.isActive = true')
      .andWhere('user.provider_id IS NOT NULL')
      .andWhere(
        '(user.password_hash IS NOT NULL OR user.google_id IS NOT NULL)',
      )
      .getRawMany<{ id: string }>();
    return rows.map(({ id }) => id);
  }

  async findMine(userId: string) {
    const inquiries = await this.inquiryRepo.find({
      where: { user_id: userId },
      relations: { provider: true },
      order: { created_at: 'DESC' },
    });
    return inquiries.map((inquiry) => ({
      id: inquiry.id,
      productId: inquiry.product_id,
      assetId: inquiry.asset_id,
      providerName: inquiry.provider.name,
      productType: inquiry.product_type,
      vehicleName: inquiry.vehicle_name,
      sharedData: inquiry.shared_data,
      consentText: inquiry.consent_text,
      status: inquiry.status,
      createdAt: inquiry.created_at,
      withdrawnAt: inquiry.withdrawn_at,
    }));
  }

  async preview(
    userId: string,
    terms: InquiryTermsDto,
  ): Promise<InquiryContent> {
    return (await this.prepare(userId, terms)).content;
  }

  async create(userId: string, dto: CreateInquiryDto): Promise<{ id: string }> {
    const { content, offer, providerId } = await this.prepare(userId, dto);
    if (content.fingerprint !== dto.fingerprint) {
      throw new DomainConflictException(
        'Podaci ili uslovi ponude su se u međuvremenu promenili. Proverite ih, pa pošaljite upit ponovo.',
      );
    }
    const openCount = await this.inquiryRepo.countBy({
      user_id: userId,
      withdrawn_at: IsNull(),
      status: Not(In(CLOSED_STATUSES)),
    });
    if (openCount >= MAX_OPEN_INQUIRIES) {
      throw new BusinessValidationException(
        `Možete imati najviše ${MAX_OPEN_INQUIRIES} otvorenih upita. Povucite neki koji vam više ne treba.`,
      );
    }
    try {
      const inquiry = await this.inquiryRepo.manager.transaction(
        async (manager) => {
          const saved = await manager.save(
            manager.create(Inquiry, {
              user_id: userId,
              provider_id: providerId,
              product_id: dto.productId,
              asset_id: dto.assetId,
              vehicle_name: offer.vehicleName,
              product_type: offer.productType,
              shared_data: toSharedData(content, dto),
              consent_text: content.consentText,
            }),
          );
          await this.notifier.notifyPartners(manager, saved, 'new');
          return saved;
        },
      );
      this.notifier.emailPartners(inquiry, 'new');
      return { id: inquiry.id };
    } catch (error) {
      // UQ_inquiries_open: i kada dva zahteva stignu istovremeno.
      if ((error as { code?: string }).code === '23505') {
        throw new DomainConflictException(
          'Za ovo vozilo i ovu ponudu ste već poslali upit.',
        );
      }
      throw error;
    }
  }

  async findOneOrFail(id: string): Promise<Inquiry> {
    const inquiry = await this.inquiryRepo.findOneBy({ id });
    if (!inquiry) throw new NotFoundException('Upit nije pronađen.');
    return inquiry;
  }

  /** Podaci se brišu odmah; ostaje samo zapis o upitu i saglasnosti. */
  async withdraw(inquiry: Inquiry): Promise<void> {
    const isWithdrawn = await this.inquiryRepo.manager.transaction(
      async (manager) => {
        const { affected } = await manager.update(
          Inquiry,
          { id: inquiry.id, withdrawn_at: IsNull() },
          { withdrawn_at: new Date(), shared_data: null },
        );
        if (!affected) return false;
        await this.notifier.notifyPartners(manager, inquiry, 'withdrawn');
        return true;
      },
    );
    if (isWithdrawn) this.notifier.emailPartners(inquiry, 'withdrawn');
  }

  private async prepare(
    userId: string,
    terms: InquiryTermsDto,
  ): Promise<PreparedInquiry> {
    const product = (
      await this.findEligibleProducts.execute(terms.assetId, {})
    ).find(({ id }) => id === terms.productId);
    // Stambene kredite partneri ne vide, pa ni upite za njih.
    if (!product?.conditions || product.product_type === ProductType.MORTGAGE) {
      throw new BusinessValidationException(
        'Ova ponuda više nije dostupna za izabrano vozilo.',
      );
    }
    const { provider } = product;
    if (!(await this.findReceivingProviderIds()).includes(provider.id)) {
      throw new BusinessValidationException(
        `${provider.name} još ne prima upite preko sajta.`,
      );
    }

    const [user, context, offer] = await Promise.all([
      this.userRepo.findOne({
        where: { id: userId },
        relations: { individualProfile: true, businessProfile: true },
      }),
      this.userContext.load(userId),
      this.describeOffer(product, terms),
    ]);
    if (!user || !context) {
      throw new NotFoundException('Korisnik nije pronađen.');
    }
    return {
      content: buildInquiryContent(
        user,
        context.income,
        context.incomeVerified,
        offer,
      ),
      offer,
      providerId: provider.id,
    };
  }

  /** Rata se računa iz današnjih uslova, i kada upit kreće iz stare simulacije. */
  private async describeOffer(
    product: FinancialProduct,
    { assetId, downPaymentPct, tenureMonths: months }: InquiryTermsDto,
  ): Promise<OfferFacts> {
    const { conditions, provider, product_type: productType } = product;
    const minDown = Number(conditions.min_down_payment_pct ?? 0);
    if (downPaymentPct < minDown) {
      throw new BusinessValidationException(
        `Ova ponuda sada traži učešće od najmanje ${minDown}%.`,
      );
    }
    if (months > conditions.max_tenure_months) {
      throw new BusinessValidationException(
        `Najduži rok ove ponude je sada ${formatMonths(conditions.max_tenure_months)}.`,
      );
    }
    const asset = await this.getAssetDetails.execute(assetId);
    const price = asset.total_price;
    const ratePct = resolveContractAnnualRatePct(conditions);
    const { monthlyPayment } = calculateProductInstallment({
      productType,
      principal: (price * (100 - downPaymentPct)) / 100,
      annualRatePct: ratePct,
      months,
      residualValue: projectAssetResidualValue(asset, price, months),
    });
    return {
      providerName: provider.name,
      productType,
      vehicleName: asset.name,
      price,
      ratePct,
      isVariable: Boolean(conditions.is_variable),
      downPaymentPct,
      months,
      monthlyPayment,
    };
  }
}
