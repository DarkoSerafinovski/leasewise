import type { Repository } from 'typeorm';
import {
  ProductType,
  type FinancialProduct,
} from 'src/common/entities/financial-product.entity';
import type { InvestmentPortfolio } from 'src/common/entities/investment-portfolio.entity';
import type { MarketCorrelation } from 'src/common/entities/market-correlations.entity';
import type { FinancingComparison } from 'src/common/finance/financing-comparison';
import type { UserFinancialContextService } from 'src/common/user-context/user-financial-context.service';
import type { GetAssetDetailsHandler } from 'src/modules/assets/features/get-asset-details/get-asset-details.handler';
import type { FindEligibleProductsForAssetHandler } from 'src/modules/financial-products/features/getEligibleProductsForAsset/find-eligible-products-for-asset.handler';
import { CalculateAmortizationHandler } from 'src/modules/financial-products/features/getFullAnalysis/calculate-amortization.handler';
import type { CalculatePortfolioReturnHandler } from 'src/modules/investments/features/calculatePortfolioReturn/calculate-portfolio-return.handler';
import { SimulationTypeEnum } from '../../dto/create-simulation.dto';
import { CalculateFinancedHandler } from '../calculateWithoutSelfFunding/calculate-financed.handler';
import { CalculateSelfFundingHandler } from '../calculateWithSelfFunding/calculate-self-funding.handler';
import { RunRiskAnalysisHandler } from '../riskAnalysis/run-risk-analysis.handler';
import { BuildSimulationInsightsHandler } from '../simulationInsights/build-simulation-insights.handler';
import { CompareWaysHandler } from './compare-ways.handler';

interface Offer {
  id: string;
  type: ProductType;
  rate: number;
  fee?: number;
  minDown?: number;
  maxTenure?: number;
}

const LOAN: Offer = { id: 'loan', type: ProductType.CASH_LOAN, rate: 8.5 };
const LEASE: Offer = {
  id: 'lease',
  type: ProductType.FINANCIAL_LEASE,
  rate: 5.75,
};
const RENTAL: Offer = {
  id: 'rental',
  type: ProductType.OPERATING_LEASE,
  rate: 6,
  maxTenure: 60,
};

function setup(offers: Offer[], portfolioReturnPct = 8) {
  const products = offers.map(
    (o) =>
      ({
        id: o.id,
        product_type: o.type,
        provider: { name: `Kuća ${o.id}` },
        conditions: {
          nominal_interest_rate: String(o.rate),
          is_variable: false,
          index_rate_ref: null,
          max_tenure_months: o.maxTenure ?? 84,
          min_down_payment_pct: String(o.minDown ?? 0),
          processing_fee_pct: String(o.fee ?? 1),
        },
      }) as unknown as FinancialProduct,
  );
  const productRepo = {
    findOne: jest.fn(({ where }: { where: { id: string } }) =>
      Promise.resolve(products.find(({ id }) => id === where.id) ?? null),
    ),
  } as unknown as Repository<FinancialProduct>;
  const portfolioRepo = {
    findOne: jest.fn().mockResolvedValue({ id: 'pf' }),
  } as unknown as Repository<InvestmentPortfolio>;
  const assetDetails = {
    execute: jest.fn().mockResolvedValue({
      total_price: 30_000,
      marketCategory: {
        category_name: 'Nova vozila',
        year_1_pct: '0.20',
        annual_avg_pct: '0.12',
        is_appreciation: false,
      },
    }),
  } as unknown as GetAssetDetailsHandler;
  const portfolioReturn = {
    execute: jest.fn().mockResolvedValue({
      expectedAnnualReturn: portfolioReturnPct,
      breakdown: [],
    }),
  } as unknown as CalculatePortfolioReturnHandler;
  const noContext = {
    load: jest.fn().mockResolvedValue(null),
  } as unknown as UserFinancialContextService;
  const amortization = new CalculateAmortizationHandler(productRepo);
  const insights = new BuildSimulationInsightsHandler(noContext);
  const financed = new CalculateFinancedHandler(
    assetDetails,
    amortization,
    portfolioRepo,
    productRepo,
    portfolioReturn,
    insights,
  );
  const selfFunding = new CalculateSelfFundingHandler(
    assetDetails,
    amortization,
    portfolioRepo,
    productRepo,
    portfolioReturn,
    insights,
    new RunRiskAnalysisHandler(
      {
        find: jest.fn().mockResolvedValue([]),
      } as unknown as Repository<MarketCorrelation>,
      noContext,
    ),
  );
  const handler = new CompareWaysHandler(
    productRepo,
    assetDetails,
    {
      execute: jest.fn().mockResolvedValue(products),
    } as unknown as FindEligibleProductsForAssetHandler,
    financed,
    selfFunding,
    portfolioReturn,
  );
  return { handler, financed, selfFunding };
}

const input = {
  assetId: 'a',
  financialProductId: 'lease',
  portfolioId: 'pf',
  downPaymentPercentage: 20,
  loanTermMonths: 48,
  bufferMonths: 3,
  simulationType: SimulationTypeEnum.FINANCED,
};

const byWay = (comparison: FinancingComparison | null, way: string) => {
  const found = comparison?.ways.find((item) => item.way === way);
  if (!found) throw new Error(`Nema načina ${way}`);
  return found;
};

describe('CompareWaysHandler', () => {
  it.each([
    { type: SimulationTypeEnum.FINANCED, returnPct: 8 },
    { type: SimulationTypeEnum.SELF_FUNDING, returnPct: 8 },
    // Portfolio ne izdrži, pa se doplaćuje iz džepa.
    { type: SimulationTypeEnum.SELF_FUNDING, returnPct: -4 },
  ])(
    '$type, prinos $returnPct%: razlika do keša je ista kao u simulaciji svake ponude',
    async ({ type, returnPct }) => {
      const s = setup([LOAN, LEASE, RENTAL], returnPct);
      const comparison = await s.handler.execute(
        { ...input, simulationType: type },
        'u',
      );
      expect(comparison?.ways).toHaveLength(4);
      const calculator =
        type === SimulationTypeEnum.FINANCED ? s.financed : s.selfFunding;
      for (const [way, id] of [
        ['loan', 'loan'],
        ['financial_lease', 'lease'],
        ['operating_lease', 'rental'],
      ]) {
        const own = await calculator.execute({
          ...input,
          financialProductId: id,
        });
        const compared = byWay(comparison, way);
        // Rata je zaokružena na cente, a kamata nije.
        expect(
          Math.abs(
            compared.advantageVsCash - (own.netBenefit - own.tco.processingFee),
          ),
        ).toBeLessThan(0.5);
        expect(compared.monthlyPayment).toBe(own.monthlyPayment);
      }
    },
  );

  it('izabrana ponuda i keš imaju iste iznose kao u izveštaju simulacije', async () => {
    const s = setup([LOAN, LEASE, RENTAL]);
    const comparison = await s.handler.execute(input, 'u');
    const { investmentTimeline } = await s.financed.execute(input);
    const end = investmentTimeline[48];
    const chosen = byWay(comparison, 'financial_lease');
    expect(chosen.isChosen).toBe(true);
    expect(chosen.moneyAtEnd).toBeCloseTo(end.financedMoney, 2);
    expect(byWay(comparison, 'cash').moneyAtEnd).toBeCloseTo(
      end.cashBuyerMoney,
      2,
    );
  });

  it('kod zakupa se vozilo ne računa, a poredak ide od najvećeg stanja', async () => {
    const comparison = await setup([LOAN, LEASE, RENTAL]).handler.execute(
      input,
      'u',
    );
    const rental = byWay(comparison, 'operating_lease');
    expect(rental.vehicleReturned).toBe(true);
    expect(rental.vehicleAtEnd).toBe(0);
    const totals = comparison?.ways.map(({ totalAtEnd }) => totalAtEnd) ?? [];
    expect(totals).toEqual([...totals].sort((a, b) => b - a));
  });

  it.each([SimulationTypeEnum.FINANCED, SimulationTypeEnum.SELF_FUNDING])(
    '%s: zakup ispod granice je najbolji način, a iznad nje nije',
    async (type) => {
      const run = async (rate: number) => {
        const comparison = await setup([
          LOAN,
          LEASE,
          { ...RENTAL, rate },
        ]).handler.execute({ ...input, simulationType: type }, 'u');
        const limit = comparison?.rentalLimit;
        if (!comparison || !limit?.maxRent || !limit.offerRent) {
          throw new Error('Očekivana je granica.');
        }
        return { comparison, limit, maxRent: limit.maxRent };
      };
      for (const rate of [0, 3, 6, 12, 20]) {
        const { comparison, limit, maxRent } = await run(rate);
        const rental = byWay(comparison, 'operating_lease');
        expect(limit.offerRent).toBe(rental.monthlyPayment);
        // Blizu granice odlučuje zaokruživanje na ceo evro.
        if (Math.abs(rental.monthlyPayment - maxRent) > 1) {
          expect(comparison.ways[0].way === 'operating_lease').toBe(
            rental.monthlyPayment < maxRent,
          );
        }
        for (const { way, maxRent: own } of limit.byWay) {
          if (own === null || Math.abs(rental.monthlyPayment - own) <= 1) {
            continue;
          }
          expect(rental.totalAtEnd > byWay(comparison, way).totalAtEnd).toBe(
            rental.monthlyPayment < own,
          );
        }
      }
    },
  );

  it('granica postoji i kada nema ponude za zakup', async () => {
    const comparison = await setup([LOAN, LEASE]).handler.execute(input, 'u');
    expect(comparison?.rentalLimit?.maxRent).toBeGreaterThan(0);
    expect(comparison?.rentalLimit?.offerRent).toBeNull();
    // Učešće od 6.000 € je oko 125 € mesečno na 48 meseci, i prinos na to.
    const { maxRent = 0, maxRentWithoutDownPayment } =
      comparison?.rentalLimit ?? {};
    const difference = (maxRentWithoutDownPayment ?? 0) - (maxRent ?? 0);
    expect(difference).toBeGreaterThan(115);
    expect(difference).toBeLessThan(160);
    expect(comparison?.rentalLimit?.byWay.map(({ way }) => way)).toEqual([
      'cash',
      'loan',
      'financial_lease',
    ]);
  });

  it.each([SimulationTypeEnum.FINANCED, SimulationTypeEnum.SELF_FUNDING])(
    '%s: cena keša je ista razlika kao kod najbolje kupovine uz finansiranje',
    async (type) => {
      const comparison = await setup([LOAN, LEASE, RENTAL]).handler.execute(
        { ...input, simulationType: type },
        'u',
      );
      const cashPrice = comparison?.cashPrice;
      expect(cashPrice?.way).toBe('financial_lease');
      expect(cashPrice?.outcomes.map((o) => o.annualReturnPct)).toEqual([
        8, 4, 0,
      ]);
      expect(
        Math.abs(
          (cashPrice?.outcomes[0].advantageVsCash ?? 0) -
            byWay(comparison, 'financial_lease').advantageVsCash,
        ),
      ).toBeLessThan(0.5);
    },
  );

  it('bez kredita i finansijskog lizinga nema cene keša', async () => {
    const comparison = await setup([RENTAL]).handler.execute(
      { ...input, financialProductId: 'rental' },
      'u',
    );
    expect(comparison?.cashPrice).toBeNull();
  });

  it('uzima ponudu sa najnižom kamatom i obradom zajedno, a izabranu ne menja', async () => {
    const comparison = await setup([
      { ...LOAN, id: 'niska-kamata', rate: 8, fee: 5 },
      { ...LOAN, id: 'povoljan', rate: 8.4, fee: 0 },
      LEASE,
      { ...LEASE, id: 'jeftiniji-lizing', rate: 3 },
    ]).handler.execute(input, 'u');
    expect(byWay(comparison, 'loan').productId).toBe('povoljan');
    expect(byWay(comparison, 'financial_lease').productId).toBe('lease');
  });

  it('kaže zašto neki način nije moguć za ove uslove', async () => {
    const comparison = await setup([
      { ...LOAN, maxTenure: 71 },
      LEASE,
      { ...RENTAL, maxTenure: 84, minDown: 30 },
    ]).handler.execute({ ...input, loanTermMonths: 72 }, 'u');
    expect(comparison?.unavailable).toEqual([
      { way: 'loan', reason: 'Najduži rok je 71 mesec.' },
      {
        way: 'operating_lease',
        reason: 'Potrebno je učešće od najmanje 30%.',
      },
    ]);
    const noLoan = await setup([LEASE]).handler.execute(input, 'u');
    expect(noLoan?.unavailable[0].reason).toBe('Nema ponude za ovo vozilo.');
  });

  it('učešće veće od celog zakupa je razlog, a ne greška poređenja', async () => {
    const comparison = await setup([LOAN, LEASE, RENTAL]).handler.execute(
      { ...input, downPaymentPercentage: 60, loanTermMonths: 24 },
      'u',
    );
    expect(comparison?.unavailable).toHaveLength(1);
    expect(comparison?.unavailable[0].reason).toContain('Smanjite učešće');
  });

  it('greška izabrane ponude se ne skriva', async () => {
    await expect(
      setup([LOAN, { ...LEASE, minDown: 30 }]).handler.execute(input, 'u'),
    ).rejects.toThrow('ispod minimuma');
  });
});
