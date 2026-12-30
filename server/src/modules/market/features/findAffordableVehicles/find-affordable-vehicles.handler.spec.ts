import type { Repository } from 'typeorm';
import { AssetType, type Asset } from 'src/common/entities/asset.entity';
import {
  ProductType,
  type FinancialProduct,
} from 'src/common/entities/financial-product.entity';
import { BodyType, FuelType } from 'src/common/entities/vehicles.entity';
import type { FindAffordableVehiclesDto } from './find-affordable-vehicles.dto';
import { FindAffordableVehiclesHandler } from './find-affordable-vehicles.handler';

const thisYear = new Date().getFullYear();

const car = (id: string, price: number, { age = 0, extras = 0 } = {}) => ({
  id,
  name: id,
  base_price: price.toFixed(2),
  currency: 'EUR',
  assetFeatures: [{ price_impact: extras }],
  marketCategory: {
    year_1_pct: '0.2',
    annual_avg_pct: '0.12',
    is_appreciation: false,
  },
  maintenances: [{ estimated_cost: '240', frequency_months: 12 }],
  insurances: [{ insurance_type: 'Obavezno', annual_premium: '360' }],
  vehicle: {
    asset_id: id,
    make: 'Marka',
    model: id,
    production_year: thisYear - age,
    fuel_type: FuelType.PETROL,
    body_type: BodyType.SEDAN,
    license_plate: 'BG-000-AA',
  },
});

const offer = (rule: object = {}) => ({
  id: 'lizing',
  product_type: ProductType.FINANCIAL_LEASE,
  max_dti_allowed: '0.45',
  provider: { name: 'Banka' },
  conditions: {
    nominal_interest_rate: '6',
    is_variable: false,
    max_tenure_months: 84,
    min_down_payment_pct: '20',
    processing_fee_pct: '1',
  },
  eligibility_rules: [
    { asset_type: AssetType.VEHICLE, is_allowed: true, ...rule },
  ],
});

const find = (
  cars: unknown[],
  products: unknown[] = [offer()],
  income: Partial<FindAffordableVehiclesDto> = {},
) => {
  const repo = (rows: unknown[]) => ({
    find: jest.fn().mockResolvedValue(rows),
  });
  return new FindAffordableVehiclesHandler(
    repo(cars) as unknown as Repository<Asset>,
    repo(products) as unknown as Repository<FinancialProduct>,
  ).execute({
    savings: 8_000,
    monthlyBudget: 300,
    months: 60,
    annualReturnPct: 4,
    includeRental: false,
    ...income,
  });
};

describe('FindAffordableVehiclesHandler', () => {
  it('prvo ide najskuplje što korisnik može, pa najbliže od nedostižnih', async () => {
    const result = await find([
      car('skupo', 60_000),
      car('malo', 10_000),
      car('nedostizno', 40_000),
      car('srednje', 15_000),
      car('jeftino', 5_000),
    ]);
    expect(result.map(({ id, status }) => [id, status])).toEqual([
      ['jeftino', 'self_funded'],
      ['srednje', 'with_contribution'],
      ['malo', 'with_contribution'],
      ['nedostizno', 'out_of_reach'],
      ['skupo', 'out_of_reach'],
    ]);
  });

  it('proverava ratu prema prihodima samo kada su uneti', async () => {
    const check = async (income: Partial<FindAffordableVehiclesDto>) =>
      (await find([car('a', 15_000)], undefined, income))[0].status;
    expect(await check({})).toBe('with_contribution');
    expect(await check({ monthlyIncome: 0 })).toBe('with_contribution');
    expect(await check({ monthlyIncome: 1_500 })).toBe('with_contribution');
    expect(await check({ monthlyIncome: 200 })).toBe('out_of_reach');
    expect(await check({ monthlyIncome: 1_500, monthlyDebt: 660 })).toBe(
      'out_of_reach',
    );
    // 80% zarade firme, a ne 45% iz ponude: 660 + rata staje u 1.200.
    expect(
      await check({ monthlyIncome: 1_500, monthlyDebt: 660, isBusiness: true }),
    ).toBe('with_contribution');
  });

  it('računa cenu sa opremom, servise i osiguranje', async () => {
    const [result] = await find([car('a', 9_000, { extras: 1_000 })]);
    expect(result.total_price).toBe(10_000);
    expect(result.holdingMonthly).toBe(50);
    expect(result.maintenanceMonthly).toBe(20);
    expect(result.insuranceMonthly).toBe(30);
  });

  it('gorivo procenjuje posebno i ne dodaje ga u mesečni iznos', async () => {
    const [result] = await find([car('a', 10_000)]);
    // 1.000 km, 6,8 l na 100 km, 1,62 € po litru.
    expect(result.fuelMonthly).toBe(110.16);
    expect(result.monthlyFromPocket).toBeCloseTo(
      (result.plan?.contribution ?? 0) + 50,
    );
  });

  it('ne nudi ponudu koja ne važi za cenu ili starost vozila', async () => {
    const planFor = async (rule: object) =>
      (await find([car('a', 10_000, { age: 6 })], [offer(rule)]))[0].plan;
    expect(await planFor({})).not.toBeNull();
    expect(await planFor({ max_asset_age: 5 })).toBeNull();
    expect(await planFor({ min_asset_value: '10001.00' })).toBeNull();
    expect(await planFor({ max_asset_value: '9999.00' })).toBeNull();
    expect(await planFor({ is_allowed: false })).toBeNull();
    expect(await planFor({ asset_type: AssetType.PROPERTY })).toBeNull();
  });

  it('označava vozilo bez kaska', async () => {
    const base = car('a', 10_000);
    const kasko = { insurance_type: 'Kasko', annual_premium: '600' };
    const insured = { ...base, insurances: [...base.insurances, kasko] };
    expect((await find([base]))[0].hasKasko).toBe(false);
    expect((await find([insured]))[0].hasKasko).toBe(true);
  });

  it('javno vraća samo podatke za karticu', async () => {
    const [result] = await find([car('a', 10_000)]);
    expect(result).not.toHaveProperty('insurances');
    expect(result.vehicle).not.toHaveProperty('license_plate');
  });
});
