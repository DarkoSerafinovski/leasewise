import { AssetType } from 'src/common/entities/asset.entity';
import { ProductType } from 'src/common/entities/financial-product.entity';
import { ManageOffersHandler } from './manage-offers.handler';
import type { CreatePartnerOfferDto } from './partner-offer.dto';

const author = { userId: 'u1', role: 'partner' };
const property = { asset_type: AssetType.PROPERTY, min_asset_value: 1 };
const offer = {
  id: 'o1',
  provider_id: 'kuca',
  eligibility_rules: [
    property,
    { asset_type: AssetType.VEHICLE, is_allowed: false },
  ],
};

const dto = (conditions: object = {}, vehicle: object = {}) =>
  ({
    product_type: ProductType.FINANCIAL_LEASE,
    max_dti_allowed: 0.45,
    conditions: {
      nominal_interest_rate: 5,
      is_variable: false,
      effective_interest_rate: 6,
      processing_fee_pct: 1,
      min_down_payment_pct: 20,
      max_tenure_months: 60,
      ...conditions,
    },
    vehicle,
  }) as CreatePartnerOfferDto;

interface Setup {
  provider?: object | null;
  found?: object | null;
  index?: object | null;
}

function setup({
  provider = { id: 'kuca' },
  found = offer,
  index = { id: 'i1', current_value: '3.00' },
}: Setup = {}) {
  const create = jest.fn().mockResolvedValue({ id: 'o1' });
  const update = jest.fn();
  const toggle = jest.fn();
  const changes = jest.fn();
  const handler = new ManageOffersHandler(
    { findOne: jest.fn().mockResolvedValue({ provider }) } as never,
    { findOne: jest.fn().mockResolvedValue(found) } as never,
    { findOneBy: jest.fn().mockResolvedValue(index) } as never,
    { execute: create } as never,
    { execute: update } as never,
    { execute: toggle } as never,
    { execute: changes } as never,
  );
  return { handler, create, update, toggle, changes };
}

describe('ManageOffersHandler', () => {
  it('ponudu druge kuće ne može ni da vidi ni da menja', async () => {
    const { handler, update, toggle, changes } = setup({
      found: { ...offer, provider_id: 'druga' },
    });
    const message = 'Nemate pristup ovoj ponudi.';
    await expect(handler.findOne('u1', 'o1')).rejects.toThrow(message);
    await expect(handler.update(author, 'o1', dto())).rejects.toThrow(message);
    await expect(handler.setStatus(author, 'o1', true)).rejects.toThrow(
      message,
    );
    await expect(handler.findChanges(author, 'o1')).rejects.toThrow(message);
    expect(update).not.toHaveBeenCalled();
    expect(toggle).not.toHaveBeenCalled();
    expect(changes).not.toHaveBeenCalled();
  });

  it('odbija nalog bez kuće i ponudu koje nema', async () => {
    await expect(
      setup({ provider: null }).handler.findAll('u1'),
    ).rejects.toThrow('Nalog nije povezan ni sa jednom kućom.');
    await expect(
      setup({ found: null }).handler.findOne('u1', 'o1'),
    ).rejects.toThrow('Ponuda nije pronađena.');
  });

  it('nova ponuda pripada njegovoj kući i nije odmah objavljena', async () => {
    const { handler, create } = setup();
    await handler.create(author, dto());
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ providerId: 'kuca', currency: 'EUR' }),
      author,
      false,
    );
  });

  it('izmena čuva pravila koja partner ne vidi', async () => {
    const { handler, update } = setup();
    await handler.update(author, 'o1', dto({}, { max_asset_value: 50_000 }));
    const [, saved] = update.mock.calls[0] as [string, { eligibility: object }];
    expect(saved.eligibility).toEqual([
      property,
      {
        max_asset_value: 50_000,
        asset_type: AssetType.VEHICLE,
        is_allowed: false,
      },
    ]);
    expect(saved).not.toHaveProperty('taxRules');
  });

  it('EKS ne može biti ispod kamate, uz uračunat indeks', async () => {
    const { handler } = setup();
    const variable = { is_variable: true, index_rate_id: 'i1' };
    await expect(handler.create(author, dto(variable))).rejects.toThrow(
      'EKS ne može biti manja od ukupne kamate (8,00%).',
    );
    await expect(
      handler.create(author, dto({ ...variable, effective_interest_rate: 8 })),
    ).resolves.toBeDefined();
  });

  it('traži indeks za promenljivu kamatu, a kod fiksne ga briše', async () => {
    await expect(
      setup({ index: null }).handler.create(author, dto({ is_variable: true })),
    ).rejects.toThrow('izaberite referentnu stopu');

    const { handler, create } = setup();
    await handler.create(author, dto({ index_rate_id: 'i1' }));
    const [saved] = create.mock.calls[0] as [CreatePartnerOfferDto];
    expect(saved.conditions.index_rate_id).toBeNull();
  });

  it('odbija obrnut raspon cena', async () => {
    await expect(
      setup().handler.create(
        author,
        dto({}, { min_asset_value: 9_000, max_asset_value: 5_000 }),
      ),
    ).rejects.toThrow('Najniža cena vozila');
  });
});
