import type { Repository } from 'typeorm';
import { AssetType, type Asset } from 'src/common/entities/asset.entity';
import {
  ProductType,
  type FinancialProduct,
} from 'src/common/entities/financial-product.entity';
import { GetAssetDetailsHandler } from 'src/modules/assets/features/get-asset-details/get-asset-details.handler';
import { FindEligibleProductsForAssetHandler } from './find-eligible-products-for-asset.handler';
import { UserRole } from 'src/common/entities/user.entity';
import type {
  UserFinancialContext,
  UserFinancialContextService,
} from 'src/common/user-context/user-financial-context.service';

const asset = {
  id: 'asset-1',
  base_price: '20000.00',
  asset_type: AssetType.VEHICLE,
  vehicle: { production_year: new Date().getFullYear() },
  assetFeatures: [{ price_impact: '3000.00' }, { price_impact: '500.00' }],
} as unknown as Asset;

function queryBuilderMock(products: unknown[] = []) {
  const params: Record<string, unknown> = {};
  const qb: Record<string, jest.Mock> = {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn(),
    getMany: jest.fn().mockResolvedValue(products),
  };
  qb.andWhere.mockImplementation(
    (_sql: string, p?: Record<string, unknown>) => {
      Object.assign(params, p ?? {});
      return qb;
    },
  );
  return { qb, params };
}

const noContext = {
  load: jest.fn().mockResolvedValue(null),
} as unknown as UserFinancialContextService;

describe('FindEligibleProductsForAssetHandler: cena imovine', () => {
  it('filtrira podobnost po ukupnoj ceni (base_price + oprema), istoj kao u simulaciji', async () => {
    const { qb, params } = queryBuilderMock();
    const productRepo = {
      createQueryBuilder: jest.fn().mockReturnValue(qb),
    } as unknown as Repository<FinancialProduct>;
    const findAsset = jest.fn().mockResolvedValue(asset);
    const assetRepo = { findOne: findAsset } as unknown as Repository<Asset>;

    const handler = new FindEligibleProductsForAssetHandler(
      productRepo,
      assetRepo,
      noContext,
    );
    await handler.execute('asset-1', {});

    expect(findAsset).toHaveBeenCalledWith(
      expect.objectContaining({
        relations: expect.arrayContaining(['assetFeatures']) as string[],
      }),
    );
    expect(params.assetValue).toBe(23_500);

    // Simulacija (GetAssetDetailsHandler.total_price) daje istu vrednost.
    const details = await new GetAssetDetailsHandler(assetRepo).execute(
      'asset-1',
    );
    expect(details.total_price).toBe(params.assetValue);
  });
});

describe('FindEligibleProductsForAssetHandler: personalizacija po korisniku (2A)', () => {
  // Cena 23.500; 0% kamate da bi rata bila lako proverljiva: glavnica / rok.
  const cheap = {
    id: 'p-cheap',
    max_dti_allowed: '0.40',
    conditions: {
      nominal_interest_rate: '0.00',
      is_variable: false,
      index_rate_ref: null,
      min_down_payment_pct: '20.00',
      max_tenure_months: 60,
    },
  };
  const strict = {
    ...cheap,
    id: 'p-strict',
    max_dti_allowed: '0.10',
  };

  // Vozilo posle 12 meseci vredi 80% cene, a posle 60 oko 48%.
  const rental = {
    ...cheap,
    id: 'p-rental',
    product_type: ProductType.OPERATING_LEASE,
    conditions: { ...cheap.conditions, min_down_payment_pct: '10.00' },
  };
  const rentalAsset = {
    ...asset,
    marketCategory: {
      year_1_pct: '0.20',
      annual_avg_pct: '0.12',
      is_appreciation: false,
    },
  } as unknown as Asset;

  function setup(
    ctx: UserFinancialContext | null,
    products: unknown[] = [cheap, strict],
    foundAsset = asset,
  ) {
    const { qb } = queryBuilderMock(products);
    const productRepo = {
      createQueryBuilder: jest.fn().mockReturnValue(qb),
    } as unknown as Repository<FinancialProduct>;
    const assetRepo = {
      findOne: jest.fn().mockResolvedValue(foundAsset),
    } as unknown as Repository<Asset>;
    const load = jest.fn().mockResolvedValue(ctx);
    const handler = new FindEligibleProductsForAssetHandler(
      productRepo,
      assetRepo,
      { load } as unknown as UserFinancialContextService,
    );
    return { handler, load, qb };
  }

  const ctx: UserFinancialContext = {
    userId: 'u-1',
    role: UserRole.INDIVIDUAL,
    income: {
      monthlyNetIncome: 2_000,
      externalMonthlyDebt: 100,
      creditLimitsMonthly: 0,
      source: 'individual',
    },
    savings: null,
    employment: null,
    incomeVerified: false,
    isVatPayer: false,
    profile: null,
  };

  it('procenjuje ratu (min. učešće, maks. rok) i DTI za svaki proizvod', async () => {
    const { handler, load } = setup(ctx);
    const result = await handler.execute('asset-1', {}, 'u-1');

    expect(load).toHaveBeenCalledWith('u-1');
    const installment = (23_500 * 0.8) / 60;
    const s = result[0].suitability;
    expect(s?.assumedDownPaymentPct).toBe(20);
    expect(s?.assumedTenureMonths).toBe(60);
    expect(s?.estimatedMonthlyPayment).toBeCloseTo(installment, 2);
    expect(s?.projectedDtiPct).toBeCloseTo(
      ((100 + installment) / 2_000) * 100,
      2,
    );
    expect(s?.withinDtiLimit).toBe(true);
    expect(result[1].suitability?.withinDtiLimit).toBe(false);
  });

  it('ocena spremnosti koristi ušteđevinu i zaposlenje sa profila', async () => {
    const { handler } = setup({
      ...ctx,
      savings: 50_000,
      employment: {
        kind: 'employed',
        since: new Date(2015, 0, 1),
        isPermanent: true,
        hasLoss: false,
      },
    });
    const [product] = await handler.execute('asset-1', {}, 'u-1');
    const readiness = product.suitability?.readiness;
    expect(readiness?.isPartial).toBe(false);
    expect(readiness?.items.map(({ key, grade }) => [key, grade])).toEqual([
      ['burden', 'A'],
      ['stability', 'A'],
      ['reserve', 'A'],
      ['downPayment', 'B'],
    ]);
    expect(readiness?.overall).toBe('A');
  });

  it('zakup: rata pokriva samo pad vrednosti, a previsoko učešće se spušta na najmanje', async () => {
    const run = (downPaymentPct: number, tenureMonths: number) =>
      setup(ctx, [rental], rentalAsset).handler.execute(
        'asset-1',
        { downPaymentPct, tenureMonths },
        'u-1',
      );
    const [long] = await run(20, 60);
    const residual = 23_500 * 0.8 * Math.pow(0.88, 4);
    expect(long.suitability?.estimatedMonthlyPayment).toBeCloseTo(
      (23_500 * 0.8 - residual) / 60,
      2,
    );
    const [short] = await run(60, 12);
    expect(short.suitability?.assumedDownPaymentPct).toBe(10);
    expect(short.suitability?.estimatedMonthlyPayment).toBeCloseTo(
      (23_500 * 0.1) / 12,
      2,
    );
  });

  it('zakup koji ne postoji ni uz najmanje učešće nije u ponudi', async () => {
    const tooHigh = {
      ...rental,
      conditions: { ...rental.conditions, min_down_payment_pct: '30.00' },
    };
    const { handler } = setup(ctx, [cheap, tooHigh], rentalAsset);
    const result = await handler.execute(
      'asset-1',
      { tenureMonths: 12 },
      'u-1',
    );
    expect(result.map((p) => p.id)).toEqual(['p-cheap']);
  });

  it('onlyAffordable=true izbacuje proizvode iznad DTI limita', async () => {
    const { handler } = setup(ctx);
    const result = await handler.execute(
      'asset-1',
      { onlyAffordable: true },
      'u-1',
    );
    expect(result.map((p) => p.id)).toEqual(['p-cheap']);
  });

  it('učešće ispod minimuma proizvoda se podiže na minimum; rok se ograničava na maksimum', async () => {
    const { handler } = setup(ctx);
    const [first] = await handler.execute(
      'asset-1',
      { downPaymentPct: 5, tenureMonths: 120 },
      'u-1',
    );
    expect(first.suitability?.assumedDownPaymentPct).toBe(20);
    expect(first.suitability?.assumedTenureMonths).toBe(60);
  });

  it('bez prihoda ili profila: suitability je null i ništa se ne filtrira (ranije ponašanje)', async () => {
    const { handler } = setup({
      ...ctx,
      income: {
        monthlyNetIncome: null,
        externalMonthlyDebt: 0,
        creditLimitsMonthly: 0,
        source: 'none',
      },
    });
    const result = await handler.execute(
      'asset-1',
      { onlyAffordable: true },
      'u-1',
    );
    expect(result).toHaveLength(2);
    expect(result.every((p) => p.suitability === null)).toBe(true);
  });

  it('selektuje max_dti_allowed i indeksnu stopu potrebne za procenu', async () => {
    const { handler, qb } = setup(null);
    await handler.execute('asset-1', {});
    const selected = qb.select.mock.calls[0][0] as string[];
    expect(selected).toEqual(
      expect.arrayContaining([
        'product.max_dti_allowed',
        'conditions.is_variable',
        'index_rate.current_value',
      ]),
    );
  });
});
