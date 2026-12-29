import type { ConfigService } from '@nestjs/config';
import type { Repository } from 'typeorm';
import type { Financing } from 'src/common/entities/financing.entity';
import type { Notification } from 'src/common/entities/notification.entity';
import type { RefinancingOffer } from 'src/common/finance/refinancing';
import type { MailService } from 'src/common/mail/mail.service';
import type { RefinancingOffersService } from '../../refinancing-offers.service';
import {
  MonitorFinancingsHandler,
  REPEAT_AFTER_MS,
} from './monitor-financings.handler';

const NOW = new Date('2027-01-15T12:00:00Z');

const offer: RefinancingOffer = {
  productId: 'p1',
  providerName: 'Banka A',
  annualRatePct: 8,
  isVariable: false,
  processingFeePct: 1,
  maxMonths: 71,
  minAmount: null,
  maxAmount: null,
};

/** Decimale iz baze su tekst. */
const financing = (overrides: Record<string, unknown> = {}) =>
  ({
    id: 'f1',
    user_id: 'u1',
    user: { role: 'individual' },
    name: 'Golf',
    remaining_debt: '20000.00',
    months_left: 48,
    annual_rate_pct: '11.000',
    last_rate_pct: '11.000',
    index_rate_id: null,
    index_rate: null,
    index_value: null,
    reference_date: NOW,
    refinancing_notified_at: null,
    ...overrides,
  }) as unknown as Financing;

const variable = (sada: string, last = '7.500') =>
  financing({
    annual_rate_pct: '7.500',
    last_rate_pct: last,
    index_rate_id: 'i1',
    index_value: '2.500',
    index_rate: { current_value: sada },
  });

function setup(
  financings: Financing[],
  options: {
    claimed?: number;
    waiting?: unknown[];
    offers?: RefinancingOffer[];
  } = {},
) {
  const insert = jest.fn();
  const claim = jest.fn().mockResolvedValue({ affected: options.claimed ?? 1 });
  const markEmailed = jest.fn().mockResolvedValue({ affected: 1 });
  const send = jest.fn().mockResolvedValue(undefined);
  const handler = new MonitorFinancingsHandler(
    {
      find: () => Promise.resolve(financings),
      manager: {
        transaction: (work: (manager: unknown) => Promise<void>) =>
          work({ update: claim, insert }),
      },
    } as unknown as Repository<Financing>,
    {
      find: () => Promise.resolve(options.waiting ?? []),
      update: markEmailed,
    } as unknown as Repository<Notification>,
    {
      load: () => Promise.resolve(options.offers ?? [offer]),
    } as unknown as RefinancingOffersService,
    { send } as unknown as MailService,
    { getOrThrow: () => 'https://primer.rs' } as unknown as ConfigService,
  );
  const messages = () =>
    insert.mock.calls.map(
      ([, value]) => value as { type: string; title: string; body: string },
    );
  return { handler, insert, claim, markEmailed, send, messages };
}

describe('MonitorFinancingsHandler', () => {
  it('javlja kada se refinansiranje isplati', async () => {
    const { handler, messages, claim } = setup([financing()]);
    await handler.execute(NOW);
    expect(messages()).toHaveLength(1);
    expect(messages()[0]).toMatchObject({
      type: 'refinancing',
      user_id: 'u1',
      financing_id: 'f1',
    });
    expect(messages()[0].body).toContain('Banka A ima fiksnu kamatu od 8%');
    expect(claim.mock.calls[0][2]).toEqual({ refinancing_notified_at: NOW });
  });

  it.each([
    [
      'skuplja ponuda',
      financing({ annual_rate_pct: '6.000', last_rate_pct: '6.000' }),
    ],
    ['otplaćeno', financing({ reference_date: new Date('2020-01-01') })],
    [
      'skoro obavešten',
      financing({
        refinancing_notified_at: new Date(NOW.getTime() - REPEAT_AFTER_MS + 1),
      }),
    ],
  ])('ne javlja: %s', async (_, item) => {
    const { handler, insert } = setup([item]);
    await handler.execute(NOW);
    expect(insert).not.toHaveBeenCalled();
  });

  it('posle 90 dana podseća ponovo', async () => {
    const { handler, insert } = setup([
      financing({
        refinancing_notified_at: new Date(NOW.getTime() - REPEAT_AFTER_MS - 1),
      }),
    ]);
    await handler.execute(NOW);
    expect(insert).toHaveBeenCalledTimes(1);
  });

  it('ne pravi drugo obaveštenje ako ga je drugi server već zauzeo', async () => {
    const { handler, insert } = setup([financing()], { claimed: 0 });
    await handler.execute(NOW);
    expect(insert).not.toHaveBeenCalled();
  });

  it('promena EURIBOR-a menja kamatu i javlja je jednom', async () => {
    const changed = setup([variable('3.000')], { offers: [] });
    await changed.handler.execute(NOW);
    expect(changed.messages()[0]).toMatchObject({
      type: 'rate_change',
      title: 'Kamata je porasla na oko 8%',
    });
    expect(changed.claim.mock.calls[0][2]).toEqual({ last_rate_pct: 8 });

    for (const item of [variable('2.550'), variable('3.000', '8.000')]) {
      const quiet = setup([item], { offers: [] });
      await quiet.handler.execute(NOW);
      expect(quiet.insert).not.toHaveBeenCalled();
    }
  });

  it('greška jednog finansiranja ne zaustavlja ostala', async () => {
    const { handler, insert } = setup([
      financing({ reference_date: 'nije datum', months_left: -1, user: null }),
      financing({ id: 'f2' }),
    ]);
    await handler.execute(NOW);
    expect(insert).toHaveBeenCalledTimes(1);
  });

  it('email ide jednom, a posle greške se pokušava ponovo', async () => {
    const waiting = [
      {
        id: 'n1',
        title: 'Naslov',
        body: 'Tekst',
        user: { email: 'a@primer.rs' },
      },
    ];
    const ok = setup([], { waiting });
    await ok.handler.execute(NOW);
    expect(ok.send).toHaveBeenCalledWith(
      'a@primer.rs',
      expect.objectContaining({
        subject: 'Naslov',
        action: {
          label: 'Pogledajte obračun',
          url: 'https://primer.rs/dashboard/finansiranje',
        },
      }),
    );
    expect(ok.markEmailed).toHaveBeenCalledTimes(1);

    const failed = setup([], { waiting });
    failed.send.mockRejectedValue(new Error('SMTP'));
    await failed.handler.execute(NOW);
    expect(failed.markEmailed).toHaveBeenLastCalledWith(
      { id: 'n1' },
      { emailed_at: null },
    );
  });
});
