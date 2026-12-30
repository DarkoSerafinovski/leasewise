import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PartnerPage } from 'src/common/entities/partner-page.entity';
import { Provider } from 'src/common/entities/provider.entity';
import { Repository } from 'typeorm';
import { AnalyticsQueries } from '../../analytics-queries.service';
import {
  getPeriod,
  toTimeline,
  wasCounted,
  type PeriodDays,
  type Step,
} from '../../period';
import { sumProducts, toOfferSteps } from '../../steps';

const SHOWN_VEHICLES = 5;

/** Zbir cele platforme i poređenje partnera. */
@Injectable()
export class AdminAnalyticsHandler {
  constructor(
    private readonly queries: AnalyticsQueries,
    @InjectRepository(PartnerPage)
    private readonly pageRepo: Repository<PartnerPage>,
    @InjectRepository(Provider)
    private readonly providerRepo: Repository<Provider>,
  ) {}

  async execute(days: PeriodDays = 30) {
    const period = getPeriod(days);
    const { current, previous } = period;
    const [
      visitsSince,
      newCustomers,
      oldCustomers,
      products,
      oldProducts,
      simulations,
      vehicles,
      demand,
      pageEvents,
      pages,
      providers,
    ] = await Promise.all([
      this.queries.visitsSince(),
      this.queries.newCustomers(current),
      this.queries.newCustomers(previous),
      this.queries.products(current),
      this.queries.products(previous),
      this.queries.simulationsByDay(current),
      this.queries.topVehicles(current, SHOWN_VEHICLES),
      this.queries.demand(current),
      this.queries.pageEvents(current),
      this.pageRepo.find(),
      this.providerRepo.find(),
    ]);

    const views = new Map(
      pageEvents
        .filter(({ event }) => event === 'view')
        .map(({ pageId, count }) => [pageId, count]),
    );
    /** `null` dok strana nije objavljena i nema poseta. */
    const getPageViews = (page: PartnerPage | undefined) =>
      page ? (views.get(page.id) ?? (page.is_published ? 0 : null)) : null;

    const houses = providers
      .map(({ id, name }) => {
        const own = products.filter(({ providerId }) => providerId === id);
        return {
          id,
          name,
          kind: 'house' as const,
          pageViews: getPageViews(
            pages.find(({ provider_id }) => provider_id === id),
          ),
          offers: own.length > 0 ? sumProducts(own) : null,
        };
      })
      .filter(({ offers, pageViews }) => offers || pageViews !== null);
    const salons = pages
      .filter(({ salon_name }) => salon_name)
      .map((page) => ({
        id: page.id,
        name: page.salon_name ?? '',
        kind: 'salon' as const,
        pageViews: getPageViews(page),
        offers: null,
      }));

    const steps: Step[] = [
      { key: 'customers', now: newCustomers, before: oldCustomers },
      ...toOfferSteps(products, oldProducts, wasCounted(visitsSince, period)),
    ];
    return {
      days,
      visitsSince,
      steps,
      selfFunding: simulations.reduce((sum, row) => sum + row.selfFunding, 0),
      timeline: toTimeline(period, simulations),
      vehicles,
      demand,
      partners: [...houses, ...salons].sort(
        (a, b) =>
          (b.offers?.inquiries ?? 0) - (a.offers?.inquiries ?? 0) ||
          (b.offers?.simulations ?? 0) - (a.offers?.simulations ?? 0) ||
          (b.pageViews ?? 0) - (a.pageViews ?? 0) ||
          a.name.localeCompare(b.name, 'sr'),
      ),
    };
  }
}
