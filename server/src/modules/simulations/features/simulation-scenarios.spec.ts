import type { Repository } from 'typeorm';
import {
  ProductType,
  type FinancialProduct,
} from 'src/common/entities/financial-product.entity';
import type { InvestmentPortfolio } from 'src/common/entities/investment-portfolio.entity';
import type { GetAssetDetailsHandler } from 'src/modules/assets/features/get-asset-details/get-asset-details.handler';
import type { CalculatePortfolioReturnHandler } from 'src/modules/investments/features/calculatePortfolioReturn/calculate-portfolio-return.handler';
import { CalculateAmortizationHandler } from 'src/modules/financial-products/features/getFullAnalysis/calculate-amortization.handler';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import {
  netFutureValueOfMonthlySeries,
  resolveInvestmentCostRates,
} from 'src/common/finance/investment-account';
import { CalculateFinancedHandler } from './calculateWithoutSelfFunding/calculate-financed.handler';
import { CalculateSelfFundingHandler } from './calculateWithSelfFunding/calculate-self-funding.handler';
import { BuildSimulationInsightsHandler } from './simulationInsights/build-simulation-insights.handler';
import type { UserFinancialContextService } from 'src/common/user-context/user-financial-context.service';
import { RunRiskAnalysisHandler } from './riskAnalysis/run-risk-analysis.handler';
import type { MarketCorrelation } from 'src/common/entities/market-correlations.entity';
import { runSelfFundingPath } from 'src/common/finance/self-funding-path';

interface Scenario {
  assetPrice: number;
  loanRatePct: number;
  portfolioReturnPct: number;
  minDownPaymentPct?: number;
  /** Operativni lizing vozila koje godišnje gubi 20%, pa 12% vrednosti. */
  isRental?: boolean;
}

function deps(s: Scenario) {
  const product = {
    id: 'prod-1',
    product_type: s.isRental
      ? ProductType.OPERATING_LEASE
      : ProductType.CASH_LOAN,
    conditions: {
      nominal_interest_rate: String(s.loanRatePct),
      effective_interest_rate: '99.00', // ne sme uticati na ratu
      is_variable: false,
      index_rate_ref: null,
      max_tenure_months: 120,
      min_down_payment_pct: String(s.minDownPaymentPct ?? 0),
    },
  } as unknown as FinancialProduct;

  const productRepo = {
    findOne: jest.fn().mockResolvedValue(product),
  } as unknown as Repository<FinancialProduct>;
  const portfolioRepo = {
    findOne: jest.fn().mockResolvedValue({ id: 'pf-1' }),
  } as unknown as Repository<InvestmentPortfolio>;
  const assetDetails = {
    execute: jest.fn().mockResolvedValue({
      total_price: s.assetPrice,
      marketCategory: s.isRental
        ? {
            category_name: 'Nova vozila',
            year_1_pct: '0.20',
            annual_avg_pct: '0.12',
            is_appreciation: false,
          }
        : undefined,
    }),
  } as unknown as GetAssetDetailsHandler;
  const portfolioReturn = {
    execute: jest.fn().mockResolvedValue({
      expectedAnnualReturn: s.portfolioReturnPct,
      breakdown: [],
    }),
  } as unknown as CalculatePortfolioReturnHandler;
  const amortization = new CalculateAmortizationHandler(productRepo);
  // Bez korisnika (userId nije prosleđen): uvidi se računaju, ali bez personalizacije.
  const noContext = {
    load: jest.fn().mockResolvedValue(null),
  } as unknown as UserFinancialContextService;
  const insights = new BuildSimulationInsightsHandler(noContext);
  const risk = new RunRiskAnalysisHandler(
    {
      find: jest.fn().mockResolvedValue([]),
    } as unknown as Repository<MarketCorrelation>,
    noContext,
  );

  return {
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

/** Bez provizije, da se porez i kamata mogu proveriti u tačan iznos. */
const NO_FEE = { transactionFeePct: 0 };

const baseInput = {
  assetId: 'asset-1',
  financialProductId: 'prod-1',
  portfolioId: 'pf-1',
  downPaymentPercentage: 20,
  loanTermMonths: 12,
};

describe('Financed scenario', () => {
  it('prinos portfolija = kamata kredita: gubi se tačno porez na iznos kamate', async () => {
    const { financed } = deps({
      assetPrice: 15_000,
      loanRatePct: 6,
      portfolioReturnPct: 6,
    });
    const r = await financed.execute({ ...baseInput, ...NO_FEE });
    // Zarada pokriva kamatu, ali se kamata ne odbija od poreza na zaradu.
    // Rata je zaokružena na cente, pa je tolerancija nekoliko centi.
    expect(Math.abs(r.netBenefit + 0.15 * r.totalInterest)).toBeLessThan(0.1);
    // Stari obračun (profit - kamata) bi ovde pokazao „korist“.
    expect(r.grossBenefit).toBeGreaterThan(r.netBenefit);
  });

  it('neto korist = FV(uloženog iznosa) - FV(rata) i manja je od bruto koristi', async () => {
    const { financed } = deps({
      assetPrice: 25_000,
      loanRatePct: 4,
      portfolioReturnPct: 8,
    });
    const r = await financed.execute({
      ...baseInput,
      ...NO_FEE,
      loanTermMonths: 60,
    });
    const monthly = 0.08 / 12;
    const grossProfit = 20_000 * (Math.pow(1 + monthly, 60) - 1);
    const expectedFinal = 20_000 + grossProfit * 0.85;
    const fvInstallments = netFutureValueOfMonthlySeries(
      r.monthlyPayment,
      monthly,
      60,
      resolveInvestmentCostRates(0),
    );
    expect(r.finalPortfolioValue).toBeCloseTo(expectedFinal, 1);
    expect(r.netBenefit).toBeCloseTo(expectedFinal - fvInstallments, 1);
    expect(r.installmentsOpportunityCost).toBeGreaterThan(0);
    expect(r.netBenefit).toBeCloseTo(
      r.grossBenefit - r.installmentsOpportunityCost,
      0,
    );
    expect(r.netBenefit).toBeGreaterThan(0);
  });

  it('prinos 0%: neto korist = -kamata, bez oportunitetnog troška', async () => {
    const { financed } = deps({
      assetPrice: 15_000,
      loanRatePct: 6,
      portfolioReturnPct: 0,
    });
    const r = await financed.execute({ ...baseInput, ...NO_FEE });
    expect(r.installmentsOpportunityCost).toBeCloseTo(0);
    expect(r.netBenefit).toBeCloseTo(-r.totalInterest, 1);
    expect(r.message).toContain('Kupovina za keš');
  });

  it('kamata kredita 0%: bez NaN, rata je linearna', async () => {
    const { financed } = deps({
      assetPrice: 15_000,
      loanRatePct: 0,
      portfolioReturnPct: 5,
    });
    const r = await financed.execute(baseInput);
    expect(r.monthlyPayment).toBe(1000);
    expect(r.totalInterest).toBe(0);
    expect(Number.isFinite(r.netBenefit)).toBe(true);
  });

  it('učešće 100%: nema kredita ni koristi', async () => {
    const { financed } = deps({
      assetPrice: 15_000,
      loanRatePct: 6,
      portfolioReturnPct: 5,
    });
    const r = await financed.execute({
      ...baseInput,
      downPaymentPercentage: 100,
    });
    expect(r.monthlyPayment).toBe(0);
    expect(r.netBenefit).toBe(0);
  });

  it('odbija učešće ispod minimuma (decimal iz baze kao string)', async () => {
    const { financed } = deps({
      assetPrice: 15_000,
      loanRatePct: 6,
      portfolioReturnPct: 5,
      minDownPaymentPct: 30,
    });
    await expect(financed.execute(baseInput)).rejects.toThrow(
      BusinessValidationException,
    );
  });

  it.each([0, -1, 6.5])('odbija neispravan rok: %p', async (months) => {
    const { financed } = deps({
      assetPrice: 15_000,
      loanRatePct: 6,
      portfolioReturnPct: 5,
    });
    await expect(
      financed.execute({ ...baseInput, loanTermMonths: months }),
    ).rejects.toThrow(BusinessValidationException);
  });
});

describe('Self-funding scenario', () => {
  it('rok nije deljiv baferom: ceo glavni iznos pokriva rate, ništa ne ostaje zarobljeno u baferu', async () => {
    // 0% kredit → rata tačno 1.000 €, 10 rata, bafer 3 meseca.
    const { selfFunding } = deps({
      assetPrice: 12_500,
      loanRatePct: 0,
      portfolioReturnPct: 6,
    });
    const r = await selfFunding.execute({
      ...baseInput,
      loanTermMonths: 10,
      bufferMonths: 3,
    });
    expect(r.monthlyPayment).toBe(1000);
    expect(r.selfFunding.isFullySelfSustained).toBe(true);
    expect(r.totalFromInvestments).toBe(10_000);
    // Glavnica 10.000 = zbir rata, pa na kraju ostaje tačno zarada portfolija.
    expect(r.finalPortfolioValue).toBeCloseTo(r.portfolioProfit, 2);
    expect(r.netBenefit).toBeCloseTo(r.portfolioProfit, 2);
  });

  it('bafer duži od roka se ograničava na broj rata', async () => {
    const { selfFunding } = deps({
      assetPrice: 7_500,
      loanRatePct: 0,
      portfolioReturnPct: 5,
    });
    const r = await selfFunding.execute({
      ...baseInput,
      loanTermMonths: 6,
      bufferMonths: 12,
    });
    expect(r.selfFunding.bufferValue).toBe(6_000);
    expect(r.initialPortfolioValue).toBe(0);
    expect(r.totalOutOfPocket).toBe(r.totalDownPayment);
  });

  it('iscrpljen portfolio: doplata iz džepa i oportunitetni trošak smanjuju neto korist', async () => {
    const { selfFunding } = deps({
      assetPrice: 50_000,
      loanRatePct: 9,
      portfolioReturnPct: 3,
    });
    const r = await selfFunding.execute({
      ...baseInput,
      loanTermMonths: 60,
      bufferMonths: 3,
    });
    expect(r.selfFunding.isFullySelfSustained).toBe(false);
    expect(r.selfFunding.depletedMonth).not.toBeNull();
    expect(r.totalOutOfPocket).toBeGreaterThan(r.totalDownPayment);
    expect(r.installmentsOpportunityCost).toBeGreaterThan(0);
    expect(r.netBenefit).toBeLessThan(r.grossBenefit);
  });

  it('prinos 0%: neto korist = -kamata', async () => {
    const { selfFunding } = deps({
      assetPrice: 15_000,
      loanRatePct: 6,
      portfolioReturnPct: 0,
    });
    const r = await selfFunding.execute({ ...baseInput, ...NO_FEE });
    expect(r.netBenefit).toBeCloseTo(-r.totalInterest, 2);
  });

  it('odbija bafer 0 (rate se inače nikad ne bi platile)', async () => {
    const { selfFunding } = deps({
      assetPrice: 15_000,
      loanRatePct: 6,
      portfolioReturnPct: 5,
    });
    await expect(
      selfFunding.execute({ ...baseInput, bufferMonths: 0 }),
    ).rejects.toThrow(BusinessValidationException);
  });

  it('kamata kredita 0%: bez NaN', async () => {
    const { selfFunding } = deps({
      assetPrice: 15_000,
      loanRatePct: 0,
      portfolioReturnPct: 5,
    });
    const r = await selfFunding.execute(baseInput);
    expect(Number.isFinite(r.netBenefit)).toBe(true);
    expect(r.totalInterest).toBe(0);
  });

  it('financed i self-funding za iste ulaze imaju istu ratu i kamatu', async () => {
    const s = { assetPrice: 30_000, loanRatePct: 5, portfolioReturnPct: 7 };
    const input = { ...baseInput, loanTermMonths: 36 };
    const f = await deps(s).financed.execute(input);
    const sf = await deps(s).selfFunding.execute(input);
    expect(sf.monthlyPayment).toBe(f.monthlyPayment);
    expect(sf.totalInterest).toBe(f.totalInterest);
    expect(sf.totalPaidToBank).toBe(f.totalPaidToBank);
  });
});

describe('Operativni lizing (zakup)', () => {
  const rental = {
    assetPrice: 30_000,
    loanRatePct: 6,
    portfolioReturnPct: 6,
    isRental: true,
  };
  const input = { ...baseInput, loanTermMonths: 36 };
  // 30.000 x 0,8 x 0,88 x 0,88
  const returnedValue = 18_585.6;

  it('prinos portfolija = kamata zakupa: gubi se porez na iznos kamate', async () => {
    const f = await deps(rental).financed.execute({ ...input, ...NO_FEE });
    expect(Math.abs(f.netBenefit + 0.15 * f.totalInterest)).toBeLessThan(0.5);
    // Rezerva ne donosi prinos, pa je self-funding malo slabiji, nikad bolji.
    const s = await deps(rental).selfFunding.execute({ ...input, ...NO_FEE });
    expect(s.netBenefit).toBeLessThanOrEqual(f.netBenefit + 0.5);
    expect(s.netBenefit).toBeGreaterThan(f.netBenefit - 300);
  });

  it('vozilo se vraća: scenario nema preostalu vrednost, a keš je ima', async () => {
    const { tco } = await deps(rental).financed.execute(input);
    expect(tco.vehicleReturned).toBe(true);
    expect(tco.scenarios.financed?.residualValue).toBe(0);
    expect(tco.scenarios.cash?.residualValue).toBeCloseTo(returnedValue, 2);
  });

  it('kamata = rate + vraćena vrednost - glavnica, a prinos 0% daje -kamatu', async () => {
    const zero = { ...rental, portfolioReturnPct: 0 };
    const f = await deps(zero).financed.execute({ ...input, ...NO_FEE });
    const s = await deps(zero).selfFunding.execute({ ...input, ...NO_FEE });
    expect(f.totalInterest).toBeCloseTo(
      f.totalInstallmentsPaid + returnedValue - 24_000,
      0,
    );
    expect(f.netBenefit).toBeCloseTo(-f.totalInterest, 0);
    expect(s.netBenefit).toBeCloseTo(-s.totalInterest, 0);
  });

  it('rata je niža nego kod kredita, a kredit ostaje isti kao ranije', async () => {
    const lease = await deps(rental).financed.execute(input);
    const loan = await deps({ ...rental, isRental: false }).financed.execute(
      input,
    );
    expect(lease.monthlyPayment).toBeLessThan(loan.monthlyPayment);
    expect(loan.tco.vehicleReturned).toBe(false);
  });

  it('osnovni stres test i Monte Carlo koriste istu korist kao simulacija', async () => {
    const r = await deps(rental).selfFunding.execute({
      ...input,
      includeRiskAnalysis: true,
      monteCarloIterations: 100,
    });
    expect(r.riskAnalysis?.stressTests.baseline.netBenefit).toBeCloseTo(
      r.netBenefit,
      0,
    );
    expect(r.riskAnalysis?.monteCarlo.netBenefit.p50).toBeCloseTo(
      r.netBenefit,
      0,
    );
  });

  it('odbija učešće veće od celog zakupa', async () => {
    await expect(
      deps(rental).financed.execute({ ...input, downPaymentPercentage: 60 }),
    ).rejects.toThrow('Smanjite učešće');
  });
});

describe('Koliko imate na kraju', () => {
  const base = { assetPrice: 30_000, loanRatePct: 6, portfolioReturnPct: 9 };
  const cases = [
    { name: 'kredit', isRental: false, down: 20 },
    { name: 'operativni lizing', isRental: true, down: 20 },
    { name: 'kredit bez učešća', isRental: false, down: 0 },
  ];

  it.each(cases)(
    '$name: razlika na kraju je neto korist, i kada portfolio ne izdrži',
    async ({ isRental, down }) => {
      for (const portfolioReturnPct of [9, -5]) {
        const { financed, selfFunding } = deps({
          ...base,
          isRental,
          portfolioReturnPct,
        });
        const input = {
          ...baseInput,
          downPaymentPercentage: down,
          loanTermMonths: 36,
        };
        for (const r of [
          await financed.execute(input),
          await selfFunding.execute({ ...input, bufferMonths: 3 }),
        ]) {
          const end = r.investmentTimeline[36];
          const returned = isRental ? (end.vehicleValue ?? 0) : 0;
          // Rata je zaokružena na cente, a kamata nije.
          expect(
            Math.abs(
              end.financedMoney - returned - end.cashBuyerMoney - r.netBenefit,
            ),
          ).toBeLessThan(0.5);
          expect(end.remainingDebt).toBe(0);
          expect(end.financedMoney).toBeCloseTo(r.finalPortfolioValue, 1);
        }
      }
    },
  );

  it('dug kreće od finansiranog iznosa i samo opada, a kod zakupa ga nema', async () => {
    const loan = await deps(base).financed.execute(baseInput);
    const debts = loan.investmentTimeline.map((p) => p.remainingDebt);
    expect(debts[0]).toBe(24_000);
    expect(debts.every((d, i) => i === 0 || d < debts[i - 1])).toBe(true);
    // Poslednja rata sa kamatom tačno zatvara dug.
    expect(debts[11] * 1.005).toBeCloseTo(loan.monthlyPayment, 0);

    const lease = await deps({ ...base, isRental: true }).financed.execute(
      baseInput,
    );
    expect(lease.investmentTimeline.every((p) => p.remainingDebt === 0)).toBe(
      true,
    );
    // Vrednost vozila je poznata, ali vozilo nije korisnikovo.
    expect(lease.investmentTimeline[0].vehicleValue).toBeGreaterThan(0);
    expect(lease.vehicleDebt).toBeNull();
    expect(loan.earlyRepayment?.points.map((p) => p.remainingDebt)).toEqual(
      debts,
    );
    expect(lease.earlyRepayment).toBeNull();
  });
});

describe('Korak 2A: nova polja ne menjaju postojeći rezultat', () => {
  it('financed i self-funding vraćaju tco/taxShield/suitability uz netaknuta stara polja', async () => {
    const { financed, selfFunding } = deps({
      assetPrice: 20_000,
      loanRatePct: 5,
      portfolioReturnPct: 7,
    });
    const f = await financed.execute(baseInput);
    const s = await selfFunding.execute(baseInput);

    for (const r of [f, s]) {
      expect(r).toEqual(
        expect.objectContaining({
          assetPrice: 20_000,
          monthlyPayment: expect.any(Number) as number,
          netBenefit: expect.any(Number) as number,
          message: expect.any(String) as string,
        }),
      );
      // Bez korisnika: nema personalizacije ni poreskog štita (ranije ponašanje).
      expect(r.taxShield).toBeNull();
      expect(r.suitability.status).toBe('unknown');
      expect(r.tco.scenarios.cash?.acquisitionCost).toBe(20_000);
    }
    expect(f.tco.scenarios.financed?.acquisitionCost).toBe(f.totalPaidToBank);
    expect(s.tco.scenarios.self_funding?.acquisitionCost).toBe(
      s.totalPaidToBank,
    );
  });
});

describe('Korak 2B: analiza rizika kroz self-funding tok', () => {
  it('bez includeRiskAnalysis odgovor nema polje riskAnalysis (kompatibilnost)', async () => {
    const { selfFunding } = deps({
      assetPrice: 20_000,
      loanRatePct: 5,
      portfolioReturnPct: 7,
    });
    const r = await selfFunding.execute(baseInput);
    expect('riskAnalysis' in r).toBe(false);
  });

  it('sa includeRiskAnalysis: osnovni stres scenario i deterministički MC = rezultat simulacije', async () => {
    const { selfFunding } = deps({
      assetPrice: 40_000,
      loanRatePct: 7,
      portfolioReturnPct: 4,
    });
    const input = {
      ...baseInput,
      loanTermMonths: 48,
      bufferMonths: 3,
      includeRiskAnalysis: true,
      monteCarloSeed: 11,
    };
    const r = await selfFunding.execute(input);
    const risk = r.riskAnalysis!;

    // Portfolio u mock-u nema instrumente, pa je MC deterministički (fallback).
    expect(risk.monteCarlo.mode).toBe('deterministic');
    expect(risk.monteCarlo.finalPortfolioValue.p50).toBeCloseTo(
      r.finalPortfolioValue,
      2,
    );
    expect(risk.monteCarlo.successProbabilityPct).toBe(
      r.selfFunding.isFullySelfSustained ? 100 : 0,
    );
    expect(risk.monteCarlo.totalShortfall.p50).toBeCloseTo(
      r.totalOutOfPocket - r.totalDownPayment,
      2,
    );
    expect(risk.monteCarlo.netBenefit.p50).toBeCloseTo(r.netBenefit, 1);

    expect(risk.stressTests.baseline.finalPortfolioValue).toBeCloseTo(
      r.finalPortfolioValue,
      2,
    );
    expect(risk.stressTests.baseline.depletedMonth).toBe(
      r.selfFunding.depletedMonth,
    );
    expect(risk.stressTests.baseline.netBenefit).toBeCloseTo(r.netBenefit, 1);
  });

  it('rezultat simulacije = putanja sa konstantnim prinosom (iscrpljen portfolio)', async () => {
    const { selfFunding } = deps({
      assetPrice: 50_000,
      loanRatePct: 9,
      portfolioReturnPct: 3,
    });
    const r = await selfFunding.execute({
      ...baseInput,
      loanTermMonths: 60,
      bufferMonths: 3,
    });
    const monthly = 0.03 / 12;
    const path = runSelfFundingPath({
      initialInvested: r.initialPortfolioValue,
      monthlyPayment: r.monthlyPayment,
      loanTermMonths: 60,
      bufferMonths: 3,
      costs: resolveInvestmentCostRates(),
      monthlyReturn: () => monthly,
      opportunityMonthlyRate: monthly,
    });
    expect(path.depletedMonth).toBe(r.selfFunding.depletedMonth);
    expect(path.finalPortfolioValue).toBeCloseTo(r.finalPortfolioValue, 2);
    expect(path.totalShortfall).toBeCloseTo(
      r.totalOutOfPocket - r.totalDownPayment,
      2,
    );
    expect(path.shortfallOpportunityCost).toBeCloseTo(
      r.installmentsOpportunityCost,
      2,
    );
  });
});

describe('Porez i provizija na ulaganja', () => {
  const scenario = {
    assetPrice: 30_000,
    loanRatePct: 5,
    portfolioReturnPct: 9,
  };
  const input = { ...baseInput, loanTermMonths: 48 };
  const both = async (overrides = {}) => [
    await deps(scenario).financed.execute({ ...input, ...overrides }),
    await deps(scenario).selfFunding.execute({ ...input, ...overrides }),
  ];

  it('zarada posle troškova je ona koja ulazi u korist', async () => {
    for (const r of await both()) {
      const { grossProfit, tax, fees, netProfit } = r.investmentCosts;
      expect(r.investmentCosts.transactionFeePct).toBe(0.5);
      expect(tax).toBeCloseTo(grossProfit * 0.15, 0);
      expect(fees).toBeGreaterThan(0);
      expect(netProfit).toBeCloseTo(grossProfit - tax - fees, 1);
      expect(r.portfolioProfit).toBeCloseTo(netProfit, 1);
    }
  });

  it('veća provizija daje manju korist', async () => {
    const [f0, s0] = await both({ transactionFeePct: 0 });
    const [f2, s2] = await both({ transactionFeePct: 2 });
    expect(f2.netBenefit).toBeLessThan(f0.netBenefit);
    expect(s2.netBenefit).toBeLessThan(s0.netBenefit);
  });

  it('stanje po mesecima pokriva ceo rok i slaže se sa rezultatom', async () => {
    const [f, s] = await both();
    for (const r of [f, s]) {
      expect(r.investmentTimeline).toHaveLength(49);
      const last = r.investmentTimeline[48];
      expect(last.month).toBe(48);
      expect(last.installmentsPaid).toBeCloseTo(r.totalInstallmentsPaid, 2);
      // Prodaja na kraju nosi još porez i proviziju.
      expect(last.portfolioValue).toBeGreaterThan(r.finalPortfolioValue);
    }
    expect(f.investmentTimeline[48].outOfPocket).toBeCloseTo(
      f.totalInstallmentsPaid,
      2,
    );
    expect(s.investmentTimeline[48].outOfPocket).toBeCloseTo(
      s.totalOutOfPocket - s.totalDownPayment,
      2,
    );
  });
});
