import type { Repository } from 'typeorm';
import {
  ProductType,
  type FinancialProduct,
} from 'src/common/entities/financial-product.entity';
import type { InvestmentPortfolio } from 'src/common/entities/investment-portfolio.entity';
import type { MarketCorrelation } from 'src/common/entities/market-correlations.entity';
import { pickAround } from 'src/common/finance/recommendations';
import type { UserFinancialContextService } from 'src/common/user-context/user-financial-context.service';
import type { GetAssetDetailsHandler } from 'src/modules/assets/features/get-asset-details/get-asset-details.handler';
import { CalculateAmortizationHandler } from 'src/modules/financial-products/features/getFullAnalysis/calculate-amortization.handler';
import type { CalculatePortfolioReturnHandler } from 'src/modules/investments/features/calculatePortfolioReturn/calculate-portfolio-return.handler';
import { SimulationTypeEnum } from '../../dto/create-simulation.dto';
import { CalculateFinancedHandler } from '../calculateWithoutSelfFunding/calculate-financed.handler';
import { CalculateSelfFundingHandler } from '../calculateWithSelfFunding/calculate-self-funding.handler';
import { RunRiskAnalysisHandler } from '../riskAnalysis/run-risk-analysis.handler';
import { BuildSimulationInsightsHandler } from '../simulationInsights/build-simulation-insights.handler';
import { BuildRecommendationsHandler } from './build-recommendations.handler';

interface Options {
  type?: ProductType;
  ratePct?: number;
  returnPct?: number;
  volatilityPct?: number;
  minDown?: number;
  maxTenure?: number;
}

function setup({
  type = ProductType.FINANCIAL_LEASE,
  ratePct = 5.75,
  returnPct = 9,
  volatilityPct = 12,
  minDown = 10,
  maxTenure = 84,
}: Options = {}) {
  const product = {
    id: 'fp',
    product_type: type,
    conditions: {
      nominal_interest_rate: String(ratePct),
      is_variable: false,
      index_rate_ref: null,
      max_tenure_months: maxTenure,
      min_down_payment_pct: String(minDown),
      processing_fee_pct: '1',
    },
  } as unknown as FinancialProduct;
  const productRepo = {
    findOne: jest.fn().mockResolvedValue(product),
  } as unknown as Repository<FinancialProduct>;
  const portfolioRepo = {
    findOne: jest.fn().mockResolvedValue({ id: 'pf' }),
  } as unknown as Repository<InvestmentPortfolio>;
  const assetDetails = {
    execute: jest.fn().mockResolvedValue({
      total_price: 20_000,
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
      expectedAnnualReturn: returnPct,
      breakdown: [
        {
          instrument_id: 'etf',
          asset_class: 'etf',
          allocation_pct: 100,
          yield_used: returnPct,
          standard_deviation: volatilityPct,
        },
      ],
    }),
  } as unknown as CalculatePortfolioReturnHandler;
  const noContext = {
    load: jest.fn().mockResolvedValue(null),
  } as unknown as UserFinancialContextService;
  const amortization = new CalculateAmortizationHandler(productRepo);
  const insights = new BuildSimulationInsightsHandler(noContext);
  const risk = new RunRiskAnalysisHandler(
    {
      find: jest.fn().mockResolvedValue([]),
    } as unknown as Repository<MarketCorrelation>,
    noContext,
  );
  return {
    handler: new BuildRecommendationsHandler(
      productRepo,
      assetDetails,
      portfolioReturn,
      risk,
    ),
    financed: new CalculateFinancedHandler(
      assetDetails,
      amortization,
      portfolioRepo,
      productRepo,
      portfolioReturn,
      insights,
    ),
    selfFunding: new CalculateSelfFundingHandler(
      assetDetails,
      amortization,
      portfolioRepo,
      productRepo,
      portfolioReturn,
      insights,
      risk,
    ),
  };
}

const input = {
  assetId: 'a',
  financialProductId: 'fp',
  portfolioId: 'pf',
  downPaymentPercentage: 20,
  loanTermMonths: 48,
  bufferMonths: 3,
  simulationType: SimulationTypeEnum.SELF_FUNDING,
};
const financedInput = { ...input, simulationType: SimulationTypeEnum.FINANCED };

async function recommend(
  options: Options = {},
  changes: Partial<typeof input> = {},
) {
  const result = await setup(options).handler.execute({ ...input, ...changes });
  if (!result) throw new Error('Nema preporuka');
  return result;
}

describe('BuildRecommendationsHandler', () => {
  it.each([
    { type: ProductType.CASH_LOAN, returnPct: 9 },
    { type: ProductType.OPERATING_LEASE, returnPct: 9 },
    // Portfolio ne izdrži.
    { type: ProductType.FINANCIAL_LEASE, returnPct: 2 },
    { type: ProductType.FINANCIAL_LEASE, returnPct: -4 },
  ])(
    '$type, prinos $returnPct%: svako učešće ima isti ishod kao sopstvena simulacija',
    async (options) => {
      const s = setup(options);
      for (const simulationType of Object.values(SimulationTypeEnum)) {
        const result = await s.handler.execute({ ...input, simulationType });
        expect(result?.downPayments.length).toBeGreaterThan(1);
        for (const variant of result?.downPayments ?? []) {
          const own = {
            ...input,
            simulationType,
            downPaymentPercentage: variant.downPaymentPct,
          };
          const simulation =
            simulationType === SimulationTypeEnum.SELF_FUNDING
              ? await s.selfFunding.execute({
                  ...own,
                  includeRiskAnalysis: true,
                })
              : await s.financed.execute(own);
          expect(variant.advantageVsCash).toBeCloseTo(
            simulation.netBenefit - simulation.tco.processingFee,
            1,
          );
          expect(variant.monthlyPayment).toBe(simulation.monthlyPayment);
          expect(variant.totalInterest).toBe(simulation.totalInterest);
          if ('riskAnalysis' in simulation) {
            expect(variant.successProbabilityPct).toBe(
              simulation.riskAnalysis?.monteCarlo.successProbabilityPct,
            );
          }
        }
      }
    },
  );

  it.each(Object.values(SimulationTypeEnum))(
    '%s: uz potreban prinos je ishod kao kod keša, a malo ispod njega lošiji',
    async (simulationType) => {
      const { requiredReturn } = await recommend({}, { simulationType });
      const required = requiredReturn.beatCashPct ?? NaN;
      const advantageAt = async (returnPct: number) =>
        (await recommend({ returnPct }, { simulationType })).downPayments.find(
          ({ isChosen }) => isChosen,
        )?.advantageVsCash;
      expect(await advantageAt(required)).toBeGreaterThanOrEqual(0);
      expect(await advantageAt(required)).toBeLessThan(5);
      expect(await advantageAt(required - 0.02)).toBeLessThan(0);
    },
  );

  it('potreban prinos za rate je granica na kojoj portfolio još izdrži', async () => {
    const { requiredReturn } = await recommend();
    const required = requiredReturn.payInstallmentsPct ?? NaN;
    const depletedAt = async (returnPct: number) =>
      (await setup({ returnPct }).selfFunding.execute(input)).selfFunding
        .depletedMonth;
    expect(await depletedAt(required)).toBeNull();
    expect(await depletedAt(required - 0.02)).not.toBeNull();
    expect(
      (await recommend({}, financedInput)).requiredReturn.payInstallmentsPct,
    ).toBeNull();
  });

  it('rokovi se porede istog dana, a najduži je isti kao njegova simulacija', async () => {
    for (const changes of [input, financedInput]) {
      const s = setup();
      const { terms } = await recommend({}, changes);
      expect(terms.comparedAtMonth).toBe(60);
      expect(terms.variants.map(({ months }) => months)).toEqual([36, 48, 60]);
      const longest = { ...changes, loanTermMonths: 60 };
      const own =
        changes === financedInput
          ? await s.financed.execute(longest)
          : await s.selfFunding.execute(longest);
      expect(terms.variants[2].advantageVsCash).toBeCloseTo(
        own.netBenefit - own.tco.processingFee,
        1,
      );
    }
  });

  it('uz prinos ispod kamate duži rok je lošiji', async () => {
    const { terms } = await recommend({ returnPct: 2 }, financedInput);
    const [shorter, , longer] = terms.variants;
    expect(longer.advantageVsCash).toBeLessThan(shorter.advantageVsCash);
  });

  it('kod zakupa se rokovi ne porede istog dana', async () => {
    const { terms } = await recommend({ type: ProductType.OPERATING_LEASE });
    expect(terms.comparedAtMonth).toBeNull();
  });

  it('učešće ne menja sigurnost otplate kredita, samo iznose', async () => {
    const { downPayments } = await recommend();
    const [first, ...rest] = downPayments;
    rest.forEach(({ successProbabilityPct }) =>
      expect(
        Math.abs(
          (successProbabilityPct ?? 0) - (first.successProbabilityPct ?? 0),
        ),
      ).toBeLessThan(0.5),
    );
    expect(first.advantageVsCash).toBeGreaterThan(rest[1].advantageVsCash);
  });

  it('predložena kamata zaista daje ciljnu sigurnost, a viša ne', async () => {
    const { remedies } = await recommend();
    expect(remedies?.currentSuccessPct).toBeLessThan(80);
    expect(remedies?.extraCapital).toBeGreaterThan(0);
    expect(remedies?.monthlyContribution).toBeGreaterThan(0);
    const ratePct = remedies?.maxAnnualRatePct ?? NaN;
    const successAt = async (rate: number) =>
      (await recommend({ ratePct: rate })).downPayments[0]
        .successProbabilityPct;
    expect(await successAt(ratePct)).toBeGreaterThanOrEqual(80);
    expect(await successAt(ratePct + 0.1)).toBeLessThan(80);
  });

  it('bez predloga kada je plan siguran ili rate plaća korisnik', async () => {
    expect((await recommend({ volatilityPct: 1 })).remedies).toBeNull();
    expect((await recommend({}, financedInput)).remedies).toBeNull();
  });

  it('predlaže samo uslove koje proizvod dozvoljava', async () => {
    const { downPayments, terms } = await recommend(
      { minDown: 20, maxTenure: 48 },
      financedInput,
    );
    expect(downPayments.map((v) => v.downPaymentPct)).toEqual([20, 30, 40]);
    expect(terms.variants.map(({ months }) => months)).toEqual([24, 36, 48]);
    await expect(recommend({ minDown: 30 })).rejects.toMatchObject({
      response: { message: 'Potrebno je učešće od najmanje 30%.' },
    });
    await expect(recommend({ maxTenure: 36 })).rejects.toMatchObject({
      response: { message: 'Najduži rok je 36 meseci.' },
    });
  });

  it('bez finansiranog iznosa nema preporuka', async () => {
    const { handler } = setup();
    expect(
      await handler.execute({ ...financedInput, downPaymentPercentage: 100 }),
    ).toBeNull();
  });
});

describe('pickAround', () => {
  it('uzima po jednu vrednost sa svake strane kada može', () => {
    const steps = [12, 24, 36, 48];
    expect(pickAround(steps, 24)).toEqual([12, 24, 36]);
    expect(pickAround(steps, 12)).toEqual([12, 24, 36]);
    expect(pickAround(steps, 48)).toEqual([24, 36, 48]);
    expect(pickAround(steps, 30)).toEqual([24, 30, 36]);
  });
});
