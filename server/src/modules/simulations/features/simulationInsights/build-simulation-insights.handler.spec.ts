import type { Asset } from 'src/common/entities/asset.entity';
import {
  ProductType,
  type FinancialProduct,
} from 'src/common/entities/financial-product.entity';
import { UserRole } from 'src/common/entities/user.entity';
import type {
  UserFinancialContext,
  UserFinancialContextService,
} from 'src/common/user-context/user-financial-context.service';
import {
  BuildSimulationInsightsHandler,
  type SimulationInsightsInput,
} from './build-simulation-insights.handler';

const asset = {
  id: 'asset-1',
  insurances: [{ annual_premium: '1200.00' }],
  maintenances: [{ estimated_cost: '600.00', frequency_months: 12 }],
  marketCategory: {
    category_name: 'Putnička vozila',
    year_1_pct: '0.2000',
    annual_avg_pct: '0.1000',
    is_appreciation: false,
  },
} as unknown as Asset;

const product = {
  id: 'prod-1',
  max_dti_allowed: '0.40',
  conditions: { processing_fee_pct: '1.00' },
  tax_rules: {
    vat_deductible_pct: '100.00',
    expense_recognition_pct: '100.00',
    is_off_balance_sheet: true,
    depreciation_acceleration_allowed: false,
  },
} as unknown as FinancialProduct;

function input(
  overrides: Partial<SimulationInsightsInput> = {},
): SimulationInsightsInput {
  return {
    simulationType: 'financed',
    userId: 'user-1',
    asset,
    product,
    loanTermMonths: 24,
    principal: 16_000,
    base: {
      assetPrice: 20_000,
      monthlyPayment: 700,
      totalPaidToBank: 4_000 + 700 * 24,
      netBenefit: 500,
      totalInterest: 800,
      annualRatePct: 5,
    },
    expectedReturnPct: 6,
    costs: { taxPct: 15, feePct: 0.5 },
    bufferMonths: 0,
    portfolioAllocations: [
      { asset_class: 'FIXED_INCOME', allocation_pct: 100 },
    ],
    ...overrides,
  };
}

function context(
  overrides: Partial<UserFinancialContext> = {},
): UserFinancialContext {
  return {
    userId: 'user-1',
    role: UserRole.INDIVIDUAL,
    income: {
      monthlyNetIncome: 3_000,
      externalMonthlyDebt: 100,
      creditLimitsMonthly: 0,
      source: 'individual',
    },
    savings: null,
    employment: null,
    incomeVerified: false,
    isVatPayer: false,
    profile: {
      riskToleranceName: 'Umeren',
      maxRiskScore: 0.5,
      experienceName: 'Iskusni',
      accessLevel: 3,
      horizonMonths: null,
      lossCapacity: null,
      isExpired: false,
    },
    ...overrides,
  };
}

function handlerWith(ctx: UserFinancialContext | null) {
  const load = jest.fn().mockResolvedValue(ctx);
  const handler = new BuildSimulationInsightsHandler({
    load,
  } as unknown as UserFinancialContextService);
  return { handler, load };
}

describe('BuildSimulationInsightsHandler: spremnost za zahtev', () => {
  it('ocenjuje iste uslove kao simulacija', async () => {
    const { handler } = handlerWith(context({ savings: 30_000 }));
    const { suitability } = await handler.execute(input());
    const readiness = suitability?.readiness;
    const find = (key: string) => readiness?.items.find((i) => i.key === key);
    // Učešće 20%, a rezerva 30.000 - 4.000 - 160 = 25.840.
    expect(find('downPayment')?.grade).toBe('B');
    expect(find('reserve')?.fact).toContain('25.840');
    expect(find('stability')?.grade).toBeNull();
    expect(readiness?.isPartial).toBe(true);
  });

  it('bez prihoda nema ocene', async () => {
    const { handler } = handlerWith(null);
    const { suitability } = await handler.execute(input());
    expect(suitability?.readiness ?? null).toBeNull();
  });
});

describe('BuildSimulationInsightsHandler: račun za firme', () => {
  const businessInputs = { businessReturnPct: 12, vehicleMonthlyIncome: 1_000 };

  it('firma dobija obračun sa unetim podacima, a fizičko lice ne', async () => {
    const business = handlerWith(context({ role: UserRole.BUSINESS })).handler;
    const { businessCase } = await business.execute(input({ businessInputs }));
    expect(businessCase?.ownBusiness.own?.annualReturnPct).toBe(12);
    expect(businessCase?.vehicleEarnings.servicesPerMonth).toBe(150);
    expect(businessCase?.vehicleEarnings.own?.monthlyIncome).toBe(1_000);

    const individual = handlerWith(context()).handler;
    const own = await individual.execute(input({ businessInputs }));
    expect(own.businessCase).toBeNull();
  });

  it('bez unosa daje samo pragove', async () => {
    const { handler } = handlerWith(context({ role: UserRole.BUSINESS }));
    const { businessCase } = await handler.execute(input());
    expect(businessCase?.ownBusiness.own).toBeNull();
    expect(businessCase?.vehicleEarnings.own).toBeNull();
    expect(businessCase?.vehicleEarnings.requiredMonthlyIncome).toBeGreaterThan(
      150,
    );
  });
});

describe('BuildSimulationInsightsHandler: TCO i rezidualna vrednost', () => {
  it('uključuje troškove držanja, rezidualnu vrednost i trošak obrade u poređenje sa kešom', async () => {
    const { handler, load } = handlerWith(context());
    const { tco } = await handler.execute(input());

    expect(load).toHaveBeenCalledWith('user-1');
    // osiguranje 100/mes + održavanje 50/mes
    expect(tco.monthlyHoldingCost).toBe(150);
    expect(tco.totalOperatingCosts).toBe(3_600);
    // 20.000 × (1 - 0.2×0.8) × (1 - 0.1×0.8), uz faktor održavanja
    const residual = 20_000 * 0.84 * 0.92;
    expect(tco.residualValue).toBeCloseTo(residual, 2);
    expect(tco.depreciation).toBeCloseTo(20_000 - residual, 2);
    expect(tco.residualValuePct).toBeCloseTo((residual / 20_000) * 100, 2);
    expect(tco.processingFee).toBe(160);
    expect(tco.valuationCategory).toBe('Putnička vozila');

    const cashTco = 20_000 + 3_600 - residual;
    expect(tco.scenarios.cash?.totalCostOfOwnership).toBeCloseTo(cashTco, 2);
    expect(tco.scenarios.financed?.totalCostOfOwnership).toBeCloseTo(
      4_000 + 700 * 24 + 160 + 3_600 - residual,
      2,
    );
    expect(tco.scenarios.financed?.economicCost).toBeCloseTo(
      cashTco - 500 + 160,
      2,
    );
    expect(tco.cheapestScenario).toBe('financed');
    expect(tco.scenarios.self_funding).toBeUndefined();
  });

  it('bez tržišne kategorije: rezidualna vrednost je null, uz napomenu', async () => {
    const { handler } = handlerWith(null);
    const { tco } = await handler.execute(
      input({
        asset: { ...asset, marketCategory: undefined } as unknown as Asset,
        userId: undefined,
      }),
    );
    expect(tco.residualValue).toBeNull();
    expect(tco.depreciation).toBeNull();
    expect(tco.notes.join(' ')).toContain('tržišnu kategoriju');
  });

  it('self-funding scenario se poredi pod ključem self_funding', async () => {
    const { handler } = handlerWith(null);
    const { tco } = await handler.execute(
      input({ simulationType: 'self_funding', userId: undefined }),
    );
    expect(tco.scenarios.self_funding).toBeDefined();
    expect(tco.scenarios.financed).toBeUndefined();
  });
});

describe('BuildSimulationInsightsHandler: poreski štit', () => {
  it('fizičko lice: taxShield je null', async () => {
    const { handler } = handlerWith(context());
    expect((await handler.execute(input())).taxShield).toBeNull();
  });

  it('pravno lice, obveznik PDV-a: štit iz tax_rules proizvoda', async () => {
    const { handler } = handlerWith(
      context({ role: UserRole.BUSINESS, isVatPayer: true }),
    );
    const { taxShield, tco } = await handler.execute(input());
    const depreciation = tco.depreciation ?? 0;
    const vat = depreciation / 6;
    expect(taxShield?.applicable).toBe(true);
    expect(taxShield?.cash?.vat).toBeCloseTo(vat, 1);
    expect(taxShield?.financed?.vat).toBeCloseTo(vat, 1);
    expect(taxShield?.cash?.incomeTax).toBeCloseTo(
      (depreciation - vat) * 0.15,
      1,
    );
    // Kamata 800 i trošak obrade 160 su jedini dodatni rashod.
    expect(taxShield?.financingCost).toBe(960);
    expect(taxShield?.savingsVsCash).toBeCloseTo(960 * 0.15, 2);
    expect(taxShield?.financingCostAfterTax).toBeCloseTo(960 * 0.85, 2);
    expect(taxShield?.afterTaxRatePct).toBeCloseTo(4.25, 2);
    expect(taxShield?.isOffBalanceSheet).toBe(true);
  });

  it('pravno lice koje nije obveznik PDV-a nema uštedu na PDV-u', async () => {
    const { handler } = handlerWith(context({ role: UserRole.BUSINESS }));
    const { taxShield } = await handler.execute(input());
    expect(taxShield?.cash?.vat).toBe(0);
    expect(taxShield?.financed?.vat).toBe(0);
    expect(taxShield?.savingsVsCash).toBeCloseTo(960 * 0.15, 2);
  });

  it('operativni lizing: rashod je cela zakupnina', async () => {
    const { handler } = handlerWith(context({ role: UserRole.BUSINESS }));
    const { taxShield, tco } = await handler.execute(
      input({
        product: { ...product, product_type: ProductType.OPERATING_LEASE },
      }),
    );
    expect(taxShield?.financed?.incomeTax).toBeCloseTo(
      ((tco.depreciation ?? 0) + 960) * 0.15,
      1,
    );
    expect(taxShield?.savingsVsCash).toBeCloseTo(960 * 0.15, 1);
  });

  it('pravno lice, proizvod bez pravila: applicable=false uz razlog', async () => {
    const { handler } = handlerWith(context({ role: UserRole.BUSINESS }));
    const { taxShield } = await handler.execute(
      input({
        product: {
          ...product,
          tax_rules: undefined,
        } as unknown as FinancialProduct,
      }),
    );
    expect(taxShield).toEqual(
      expect.objectContaining({
        applicable: false,
        reason: expect.any(String) as string,
      }),
    );
  });
});

describe('BuildSimulationInsightsHandler: podobnost (DTI + profil)', () => {
  it('koristi prihod, dug i profil korisnika', async () => {
    const { handler } = handlerWith(context());
    const { suitability } = await handler.execute(input());
    expect(suitability.status).toBe('ok');
    expect(suitability.credit.projectedDtiPct).toBeCloseTo(
      ((100 + 700) / 3_000) * 100,
    );
    expect(suitability.credit.maxDtiAllowedPct).toBeCloseTo(40);
    expect(suitability.investment.portfolioRiskScore).toBeCloseTo(0.25);
  });

  it('bez korisnika/konteksta: status unknown (ranije ponašanje)', async () => {
    const { handler, load } = handlerWith(null);
    const { suitability } = await handler.execute(input({ userId: undefined }));
    expect(load).not.toHaveBeenCalled();
    expect(suitability.status).toBe('unknown');
  });
});
