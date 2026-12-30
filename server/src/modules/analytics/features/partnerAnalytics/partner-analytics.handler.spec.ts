import { PartnerAnalyticsHandler } from './partner-analytics.handler';

const product = (id: string, changes: object = {}) => ({
  id,
  providerId: 'k1',
  productType: 'CASH_LOAN',
  isActive: true,
  views: 4,
  simulations: 2,
  inquiries: 1,
  won: 0,
  ...changes,
});

function setup(page: object, since: string | null = '2020-01-01') {
  const queries = {
    visitsSince: jest.fn().mockResolvedValue(since),
    pageEvents: jest
      .fn()
      .mockResolvedValue([{ pageId: 'p1', event: 'view', count: 7 }]),
    pageViewsByDay: jest.fn().mockResolvedValue([]),
    products: jest
      .fn()
      .mockResolvedValue([
        product('a', { isActive: false, views: 90 }),
        product('b'),
        product('c', { views: 9 }),
      ]),
    waitingInquiries: jest.fn().mockResolvedValue(1),
    demand: jest.fn().mockResolvedValue(null),
  };
  const handler = new PartnerAnalyticsHandler(
    {
      findOwn: () => Promise.resolve({ id: 'p1', is_published: true, ...page }),
    } as never,
    queries as never,
    { find: () => Promise.resolve([]) } as never,
  );
  return { handler, queries };
}

describe('PartnerAnalyticsHandler', () => {
  it('kuća vidi samo svoju stranu i svoje ponude', async () => {
    const { handler, queries } = setup({ provider_id: 'k1' });
    const { page, house } = await handler.execute('u1');
    expect(queries.pageEvents).toHaveBeenCalledWith(expect.anything(), 'p1');
    expect(queries.products).toHaveBeenCalledWith(expect.anything(), 'k1');
    expect(queries.demand).toHaveBeenCalledWith(expect.anything(), 'k1');
    expect(page.steps).toEqual([
      { key: 'view', now: 7, before: 7 },
      { key: 'calculation', now: 0, before: 0 },
      { key: 'contact', now: 0, before: 0 },
    ]);
    expect(house?.steps[1]).toEqual({ key: 'simulations', now: 6, before: 6 });
    // Objavljene prve, pa od najgledanije.
    expect(house?.offers.map(({ id }) => id)).toEqual(['c', 'b', 'a']);
    expect(house?.offers[0]).not.toHaveProperty('providerId');
  });

  it('salon nema ponude ni upite', async () => {
    const { handler, queries } = setup({ provider_id: null });
    await expect(handler.execute('u1')).resolves.toMatchObject({ house: null });
    expect(queries.products).not.toHaveBeenCalled();
    expect(queries.waitingInquiries).not.toHaveBeenCalled();
  });

  it('bez ranijeg brojanja ne poredi posete, ali poredi upite', async () => {
    const { handler } = setup({ provider_id: 'k1' }, null);
    const { page, house } = await handler.execute('u1');
    expect(page.steps[0].before).toBeNull();
    expect(house?.steps[0].before).toBeNull();
    expect(house?.steps[2].before).toBe(3);
  });
});
