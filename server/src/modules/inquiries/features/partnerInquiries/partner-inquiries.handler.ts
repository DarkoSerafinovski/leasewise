import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Inquiry, InquiryStatus } from 'src/common/entities/inquiry.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';
import { ManageOffersHandler } from 'src/modules/partners/features/manageOffers/manage-offers.handler';
import { type FindOptionsWhere, IsNull, Not, Repository } from 'typeorm';
import { getInquiryNumber } from '../../inquiry-messages';
import { InquiryNotifier } from '../../inquiry-notifier.service';
import { buildInquiriesCsv } from './inquiries-csv';
import {
  INQUIRY_FILTERS,
  type InquiryFilter,
  type PartnerInquiriesQueryDto,
} from './partner-inquiries.dto';

const PAGE_SIZE = 20;
/** Da izvoz ne učita neograničeno mnogo redova u memoriju. */
export const MAX_EXPORTED = 5000;

/** Upiti kuće kojoj partner pripada. Kuća se čita iz baze, ne iz zahteva. */
@Injectable()
export class PartnerInquiriesHandler {
  constructor(
    @InjectRepository(Inquiry)
    private readonly inquiryRepo: Repository<Inquiry>,
    private readonly offers: ManageOffersHandler,
    private readonly notifier: InquiryNotifier,
  ) {}

  async findAll(
    userId: string,
    { status, page = 1 }: PartnerInquiriesQueryDto,
  ) {
    const { id: providerId } = await this.offers.getProvider(userId);
    const [items, counts] = await Promise.all([
      this.inquiryRepo.find({
        where: this.toWhere(providerId, status),
        order: { created_at: 'DESC', id: 'ASC' },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      this.countByStatus(providerId),
    ]);
    const total = status
      ? counts[status]
      : INQUIRY_FILTERS.reduce((sum, key) => sum + counts[key], 0);
    return {
      items: items.map((inquiry) => ({
        id: inquiry.id,
        number: getInquiryNumber(inquiry.id),
        vehicleName: inquiry.vehicle_name,
        productType: inquiry.product_type,
        status: inquiry.status,
        sharedData: inquiry.shared_data,
        consentText: inquiry.consent_text,
        createdAt: inquiry.created_at,
        withdrawnAt: inquiry.withdrawn_at,
      })),
      counts,
      totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    };
  }

  async setStatus(
    userId: string,
    id: string,
    status: InquiryStatus,
  ): Promise<void> {
    const provider = await this.offers.getProvider(userId);
    const inquiry = await this.inquiryRepo.findOneBy({ id });
    if (!inquiry) throw new NotFoundException('Upit nije pronađen.');
    if (inquiry.provider_id !== provider.id) {
      throw new ForbiddenException('Nemate pristup ovom upitu.');
    }
    if (inquiry.status === status) return;
    try {
      await this.inquiryRepo.manager.transaction(async (manager) => {
        const { affected } = await manager.update(
          Inquiry,
          { id, withdrawn_at: IsNull() },
          { status, status_changed_at: new Date() },
        );
        if (!affected) {
          throw new BusinessValidationException(
            'Kupac je povukao ovaj upit, pa stanje više ne može da se menja.',
          );
        }
        await this.notifier.notifyCustomer(
          manager,
          { ...inquiry, status },
          provider.name,
        );
      });
    } catch (error) {
      // UQ_inquiries_open: zatvoren upit se ne otvara pored novog istog.
      if ((error as { code?: string }).code === '23505') {
        throw new DomainConflictException(
          'Kupac je u međuvremenu poslao nov upit za istu ponudu. Nastavite na njemu.',
        );
      }
      throw error;
    }
  }

  /** Povučeni upiti se ne izvoze, jer u njima više nema podataka. */
  async exportCsv(userId: string, status?: InquiryFilter): Promise<string> {
    const { id: providerId } = await this.offers.getProvider(userId);
    if (status === 'withdrawn') return buildInquiriesCsv([]);
    const inquiries = await this.inquiryRepo.find({
      where: {
        ...this.toWhere(providerId, status),
        withdrawn_at: IsNull(),
      },
      order: { created_at: 'DESC', id: 'ASC' },
      take: MAX_EXPORTED,
    });
    return buildInquiriesCsv(inquiries);
  }

  private toWhere(
    providerId: string,
    status?: InquiryFilter,
  ): FindOptionsWhere<Inquiry> {
    if (!status) return { provider_id: providerId };
    return status === 'withdrawn'
      ? { provider_id: providerId, withdrawn_at: Not(IsNull()) }
      : { provider_id: providerId, withdrawn_at: IsNull(), status };
  }

  private async countByStatus(
    providerId: string,
  ): Promise<Record<InquiryFilter, number>> {
    const rows = await this.inquiryRepo
      .createQueryBuilder('inquiry')
      .select(
        `CASE WHEN inquiry.withdrawn_at IS NULL THEN inquiry.status ELSE 'withdrawn' END`,
        'key',
      )
      .addSelect('COUNT(*)', 'count')
      .where('inquiry.provider_id = :providerId', { providerId })
      .groupBy('1')
      .getRawMany<{ key: InquiryFilter; count: string }>();
    const counts = Object.fromEntries(
      INQUIRY_FILTERS.map((key) => [key, 0]),
    ) as Record<InquiryFilter, number>;
    for (const { key, count } of rows) counts[key] = Number(count);
    return counts;
  }
}
