import type { Repository } from 'typeorm';
import type { IndexRate } from 'src/common/entities/index-rate.entity';
import { getLastFullMonth, isNewer, parseEuribor } from './ecb-euribor';
import { SyncEuriborHandler } from './sync-euribor.handler';

const csv = (period: string, value: string) =>
  `KEY,FREQ,TIME_PERIOD,OBS_VALUE,OBS_STATUS\nFM.M,M,${period},${value},A\n`;

const rate = (overrides: Partial<IndexRate> = {}) =>
  ({
    id: '1',
    name: '3M EURIBOR',
    source_period: null,
    last_updated: new Date('2026-12-27T10:00:00Z'),
    ...overrides,
  }) as IndexRate;

describe('ECB EURIBOR', () => {
  it('čita poslednji mesec i zaokružuje na tri decimale', () => {
    expect(parseEuribor(csv('2026-11', '2.7874762'))).toEqual({
      period: '2026-11',
      value: 2.787,
    });
  });

  it.each([
    ['prazan odgovor', ''],
    ['bez vrednosti', csv('2026-11', '')],
    ['nemoguća stopa', csv('2026-11', '278.7')],
    ['pogrešan period', csv('2026-Q4', '2.7')],
  ])('odbija: %s', (_, text) => {
    expect(() => parseEuribor(text)).toThrow('ECB');
  });

  it('poslednji završen mesec prelazi u prošlu godinu', () => {
    expect(getLastFullMonth(new Date('2027-01-05T00:00:00Z'))).toBe('2026-12');
  });

  it('stariji prosek ne menja noviju vrednost', () => {
    expect(isNewer(rate(), '2026-11')).toBe(false);
    expect(isNewer(rate(), '2026-12')).toBe(true);
    expect(isNewer(rate({ source_period: '2026-12' }), '2026-12')).toBe(false);
    expect(isNewer(rate({ source_period: '2026-12' }), '2027-01')).toBe(true);
  });
});

describe('SyncEuriborHandler', () => {
  const january = new Date('2027-01-05T00:00:00Z');
  const update = jest.fn();
  const handlerFor = (rates: IndexRate[]) =>
    new SyncEuriborHandler({
      find: () => Promise.resolve(rates),
      update,
    } as unknown as Repository<IndexRate>);

  const respond = (body: string, ok = true) =>
    jest.spyOn(global, 'fetch').mockResolvedValue({
      ok,
      status: ok ? 200 : 503,
      text: () => Promise.resolve(body),
    } as Response);

  beforeEach(() => update.mockReset());
  afterEach(() => jest.restoreAllMocks());

  it('upisuje nov prosek, a ostale stope ne dira', async () => {
    const fetch = respond(csv('2026-12', '2.9123'));
    const handler = handlerFor([rate(), rate({ name: 'Fiksna stopa' })]);
    expect(await handler.execute(january)).toBe(1);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith(
      { id: '1' },
      { current_value: 2.912, source_period: '2026-12' },
    );
  });

  it('ne zove ECB kada novijeg podatka ne može da bude', async () => {
    const fetch = respond('');
    const handler = handlerFor([rate({ source_period: '2026-12' })]);
    expect(await handler.execute(january)).toBe(0);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('prosek koji još nije objavljen i greška ostavljaju staru vrednost', async () => {
    respond(csv('2026-11', '2.787'));
    expect(await handlerFor([rate()]).execute(january)).toBe(0);
    respond('', false);
    expect(await handlerFor([rate()]).execute(january)).toBe(0);
    expect(update).not.toHaveBeenCalled();
  });
});
