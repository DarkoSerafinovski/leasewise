import { ProductType } from 'src/common/entities/financial-product.entity';
import { Inquiry } from 'src/common/entities/inquiry.entity';
import type { CreateInquiryDto } from './inquiry.dto';
import {
  MAX_OPEN_INQUIRIES,
  ManageInquiriesHandler,
} from './manage-inquiries.handler';

const terms = {
  assetId: 'a1',
  productId: 'p1',
  downPaymentPct: 20,
  tenureMonths: 60,
};
const product = {
  id: 'p1',
  product_type: ProductType.CASH_LOAN,
  provider: { id: 'kuca', name: 'OTP Banka' },
  conditions: {
    nominal_interest_rate: 6,
    is_variable: false,
    min_down_payment_pct: 10,
    max_tenure_months: 72,
  },
};

function setup({
  receiving = ['kuca'],
  openCount = 0,
  products = [product],
}: { receiving?: string[]; openCount?: number; products?: object[] } = {}) {
  const save = jest.fn().mockResolvedValue({ id: 'u1' });
  const update = jest.fn().mockResolvedValue({ affected: 1 });
  const notifier = { notifyPartners: jest.fn(), emailPartners: jest.fn() };
  const manager = {
    save,
    update,
    create: (_: unknown, value: object) => value,
  };
  const builder = {
    select: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getRawMany: jest.fn().mockResolvedValue(receiving.map((id) => ({ id }))),
  };
  const handler = new ManageInquiriesHandler(
    {
      manager: {
        transaction: (run: (m: object) => unknown) => run(manager),
      },
      countBy: jest.fn().mockResolvedValue(openCount),
    } as never,
    {
      createQueryBuilder: () => builder,
      findOne: jest.fn().mockResolvedValue({
        email: 'ana@primer.rs',
        email_confirmed_at: new Date(),
        individualProfile: { first_name: 'Ana', last_name: 'Anić' },
      }),
    } as never,
    {
      execute: jest.fn().mockResolvedValue({
        name: 'Škoda Octavia',
        total_price: 30000,
        marketCategory: null,
      }),
    } as never,
    { execute: jest.fn().mockResolvedValue(products) } as never,
    {
      load: jest.fn().mockResolvedValue({
        income: { monthlyNetIncome: 1500, externalMonthlyDebt: 0 },
        incomeVerified: false,
      }),
    } as never,
    notifier as never,
  );
  const toDto = async (changes: object = {}) =>
    ({
      ...terms,
      consent: true,
      includeFinances: false,
      fingerprint: (await handler.preview('k1', terms)).fingerprint,
      ...changes,
    }) as CreateInquiryDto;
  return { handler, save, update, toDto, notifier };
}

describe('ManageInquiriesHandler', () => {
  it('čuva tačno ono što je kupac video', async () => {
    const { handler, save, toDto } = setup();
    const { sections, consentText } = await handler.preview('k1', terms);
    await handler.create('k1', await toDto());
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 'k1',
        provider_id: 'kuca',
        shared_data: sections,
        consent_text: consentText,
      }),
    );
  });

  it('odbija upit kada su se podaci promenili posle pregleda', async () => {
    const { handler, save, toDto } = setup();
    await expect(
      handler.create('k1', await toDto({ fingerprint: 'staro' })),
    ).rejects.toMatchObject({ status: 409 });
    expect(save).not.toHaveBeenCalled();
  });

  it('odbija kuću koja nema ko da pročita upit', async () => {
    const { handler } = setup({ receiving: ['druga'] });
    await expect(handler.preview('k1', terms)).rejects.toThrow(
      'OTP Banka još ne prima upite',
    );
  });

  it.each([
    [{ downPaymentPct: 5 }, 'najmanje 10%'],
    [{ tenureMonths: 84 }, '72 meseca'],
  ])('odbija uslove van ponude %p', async (changes, message) => {
    const { handler } = setup();
    await expect(
      handler.preview('k1', { ...terms, ...changes }),
    ).rejects.toThrow(message);
  });

  it.each([
    ['povučenu ponudu', []],
    ['stambeni kredit', [{ ...product, product_type: ProductType.MORTGAGE }]],
  ])('odbija %s', async (_, products) => {
    const { handler } = setup({ products });
    await expect(handler.preview('k1', terms)).rejects.toThrow(
      'više nije dostupna',
    );
  });

  it('ograničava broj poslatih upita', async () => {
    const { handler, toDto } = setup({ openCount: MAX_OPEN_INQUIRIES });
    await expect(handler.create('k1', await toDto())).rejects.toThrow(
      'najviše 10',
    );
  });

  it('dupli upit javlja kao 409', async () => {
    const { handler, save, toDto } = setup();
    save.mockRejectedValue({ code: '23505' });
    await expect(handler.create('k1', await toDto())).rejects.toMatchObject({
      status: 409,
    });
  });

  it('javlja kući tek kada je upit upisan', async () => {
    const { handler, save, toDto, notifier } = setup();
    await handler.create('k1', await toDto());
    expect(notifier.emailPartners).toHaveBeenCalledWith({ id: 'u1' }, 'new');

    save.mockRejectedValue({ code: '23505' });
    notifier.emailPartners.mockClear();
    await expect(handler.create('k1', await toDto())).rejects.toThrow();
    expect(notifier.emailPartners).not.toHaveBeenCalled();
  });

  it('povlačenje briše podatke i javlja kući jednom', async () => {
    const { handler, update, notifier } = setup();
    const inquiry = { id: 'u1' } as Inquiry;
    await handler.withdraw(inquiry);
    expect(update).toHaveBeenCalledWith(
      Inquiry,
      expect.objectContaining({ id: 'u1' }),
      expect.objectContaining({ shared_data: null }),
    );
    update.mockResolvedValue({ affected: 0 });
    await handler.withdraw(inquiry);
    expect(notifier.emailPartners).toHaveBeenCalledTimes(1);
  });
});
