import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PAGE_EVENTS } from 'src/common/entities/daily-count.entity';
import { ProductCondition } from 'src/common/entities/product-condition.entity';
import { resolveContractAnnualRatePct } from 'src/common/finance/loan-math';
import { PartnerPagesService } from 'src/modules/partner-pages/partner-pages.service';
import { In, Repository } from 'typeorm';
import { AnalyticsQueries } from '../../analytics-queries.service';
import {
  getPeriod,
  toTimeline,
  wasCounted,
  type Period,
  type PeriodDays,
  type Step,
} from '../../period';
import { toOfferSteps } from '../../steps';

/** Statistika sopstvene kuće ili salona, koji se čitaju iz baze. */
@Injectable()
export class PartnerAnalyticsHandler {
  constructor(
    private readonly pages: PartnerPagesService,
    private readonly queries: AnalyticsQueries,
    @InjectRepository(ProductCondition)
    private readonly conditionRepo: Repository<ProductCondition>,
  ) {}

  async execute(userId: string, days: PeriodDays = 30) {
    const page = await this.pages.findOwn(userId);
    const period = getPeriod(days);
    const visitsSince = await this.queries.visitsSince();
    const hasPrevious = wasCounted(visitsSince, period);
    const [now, before, views, house] = await Promise.all([
      this.queries.pageEvents(period.current, page.id),
      this.queries.pageEvents(period.previous, page.id),
      this.queries.pageViewsByDay(period.current, page.id),
      page.provider_id
        ? this.getHouse(page.provider_id, period, hasPrevious)
        : null,
    ]);
    const find = (rows: typeof now, key: string) =>
      rows.find(({ event }) => event === key)?.count ?? 0;

    return {
      days,
      visitsSince,
      page: {
        isPublished: page.is_published,
        steps: PAGE_EVENTS.map(
          (key): Step => ({
            key,
            now: find(now, key),
            before: hasPrevious ? find(before, key) : null,
          }),
        ),
        timeline: toTimeline(period, views),
      },
      /** `null` kod salona, koji nema svoje ponude ni upite. */
      house,
    };
  }

  private async getHouse(
    providerId: string,
    { current, previous }: Period,
    hasPreviousViews: boolean,
  ) {
    const [now, before, waitingInquiries, demand] = await Promise.all([
      this.queries.products(current, providerId),
      this.queries.products(previous, providerId),
      this.queries.waitingInquiries(providerId),
      this.queries.demand(current, providerId),
    ]);
    const conditions = await this.conditionRepo.find({
      where: { product_id: In(now.map(({ id }) => id)) },
      relations: { index_rate_ref: true },
    });
    const rates = new Map(
      conditions.map((item) => [
        item.product_id,
        resolveContractAnnualRatePct(item),
      ]),
    );
    return {
      steps: toOfferSteps(now, before, hasPreviousViews),
      offers: now
        .map((offer) => ({
          id: offer.id,
          productType: offer.productType,
          isActive: offer.isActive,
          ratePct: rates.get(offer.id) ?? null,
          views: offer.views,
          simulations: offer.simulations,
          inquiries: offer.inquiries,
          won: offer.won,
        }))
        .sort(
          (a, b) =>
            Number(b.isActive) - Number(a.isActive) ||
            b.views - a.views ||
            b.simulations - a.simulations,
        ),
      waitingInquiries,
      demand,
    };
  }
}
