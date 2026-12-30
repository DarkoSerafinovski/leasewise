import { AdminAnalyticsHandler } from './admin-analytics.handler';

const counts = { views: 3, simulations: 2, inquiries: 1, won: 1 };

it('sabira ponude po kući i razlikuje kuće od salona', async () => {
  const queries = {
    visitsSince: () => Promise.resolve(null),
    newCustomers: () => Promise.resolve(4),
    products: () =>
      Promise.resolve([
        { providerId: 'k1', ...counts },
        { providerId: 'k1', ...counts },
        { providerId: 'k2', ...counts, inquiries: 5 },
      ]),
    simulationsByDay: () =>
      Promise.resolve([{ day: '2020-01-01', count: 6, selfFunding: 2 }]),
    topVehicles: () => Promise.resolve([]),
    demand: () => Promise.resolve(null),
    pageEvents: () =>
      Promise.resolve([
        { pageId: 'p1', event: 'view', count: 8 },
        { pageId: 'p1', event: 'contact', count: 2 },
      ]),
  };
  const pages = [
    { id: 'p1', provider_id: 'k1', salon_name: null, is_published: true },
    { id: 'p2', provider_id: null, salon_name: 'Salon', is_published: true },
    { id: 'p3', provider_id: 'k2', salon_name: null, is_published: false },
  ];
  const providers = [
    { id: 'k1', name: 'Prva' },
    { id: 'k2', name: 'Druga' },
    { id: 'k3', name: 'Bez ponuda' },
  ];
  const handler = new AdminAnalyticsHandler(
    queries as never,
    { find: () => Promise.resolve(pages) } as never,
    { find: () => Promise.resolve(providers) } as never,
  );

  const result = await handler.execute();

  expect(
    result.partners.map(({ name, pageViews, offers }) => [
      name,
      pageViews,
      offers?.inquiries,
    ]),
  ).toEqual([
    ['Druga', null, 5],
    ['Prva', 8, 2],
    ['Salon', 0, undefined],
  ]);
  expect(result.selfFunding).toBe(2);
  expect(result.steps[0]).toEqual({ key: 'customers', now: 4, before: 4 });
});
