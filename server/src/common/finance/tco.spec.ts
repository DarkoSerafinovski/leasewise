import {
  calculateMonthlyHoldingCosts,
  compareScenarioTco,
  MAINTENANCE_DEPRECIATION_FACTOR,
  nominalTco,
  projectAssetValue,
} from './tco';

describe('calculateMonthlyHoldingCosts', () => {
  it('sabira osiguranje (godišnje/12), održavanje (trošak/frekvencija) i porez na imovinu', () => {
    const r = calculateMonthlyHoldingCosts({
      insurances: [{ annual_premium: '600.00' }, { annual_premium: 1200 }],
      maintenances: [
        { estimated_cost: '300.00', frequency_months: 12 },
        { estimated_cost: 90, frequency_months: '3' },
      ],
      annualPropertyTax: '240',
    });
    expect(r.monthlyInsurance).toBeCloseTo(150);
    expect(r.monthlyMaintenance).toBeCloseTo(25 + 30);
    expect(r.monthlyPropertyTax).toBeCloseTo(20);
    expect(r.monthlyInsuranceAndMaintenance).toBeCloseTo(205);
    expect(r.monthlyTotal).toBeCloseTo(225);
  });

  it('preskače održavanje sa frekvencijom 0 (bez deljenja nulom) i radi bez podataka', () => {
    const r = calculateMonthlyHoldingCosts({
      maintenances: [{ estimated_cost: 500, frequency_months: 0 }],
    });
    expect(r.monthlyTotal).toBe(0);
    expect(Number.isFinite(r.monthlyMaintenance)).toBe(true);
    expect(calculateMonthlyHoldingCosts({}).monthlyTotal).toBe(0);
  });
});

describe('projectAssetValue', () => {
  const curve = {
    year_1_pct: '0.2000',
    annual_avg_pct: '0.1000',
    is_appreciation: false,
  };

  /** Raniji obračun iz CalculateValuationHandler (cele godine). */
  function legacyValuation(
    value: number,
    years: number,
    c: typeof curve,
    hasMaintenance: boolean,
  ) {
    for (let i = 1; i <= years; i++) {
      let rate = i === 1 ? Number(c.year_1_pct) : Number(c.annual_avg_pct);
      if (!c.is_appreciation && hasMaintenance) rate *= 0.8;
      value = c.is_appreciation ? value * (1 + rate) : value * (1 - rate);
    }
    return value;
  }

  it.each([
    [1, false],
    [3, false],
    [5, true],
  ])(
    'za %i cele godine (održavanje: %s) daje isto što i raniji obračun procene vrednosti',
    (years, care) => {
      expect(projectAssetValue(20_000, curve, years * 12, care)).toBeCloseTo(
        legacyValuation(20_000, years, curve, care),
        6,
      );
    },
  );

  it('prva godina: 20% pada, sledeće 10%; uz održavanje stopa × 0.8', () => {
    expect(projectAssetValue(10_000, curve, 24, false)).toBeCloseTo(
      10_000 * 0.8 * 0.9,
    );
    expect(projectAssetValue(10_000, curve, 12, true)).toBeCloseTo(
      10_000 * (1 - 0.2 * MAINTENANCE_DEPRECIATION_FACTOR),
    );
  });

  it('nepotpuna godina se ukamaćuje srazmerno (18 meseci je između 12 i 24)', () => {
    const v12 = projectAssetValue(10_000, curve, 12, false);
    const v18 = projectAssetValue(10_000, curve, 18, false);
    const v24 = projectAssetValue(10_000, curve, 24, false);
    expect(v18).toBeCloseTo(v12 * Math.pow(0.9, 0.5));
    expect(v18).toBeLessThan(v12);
    expect(v18).toBeGreaterThan(v24);
  });

  it('kategorija sa rastom vrednosti (nekretnine) povećava vrednost i ignoriše faktor održavanja', () => {
    const up = {
      year_1_pct: 0.05,
      annual_avg_pct: 0.03,
      is_appreciation: true,
    };
    expect(projectAssetValue(100_000, up, 24, true)).toBeCloseTo(
      100_000 * 1.05 * 1.03,
    );
  });

  it('0 meseci vraća početnu vrednost', () => {
    expect(projectAssetValue(15_000, curve, 0, false)).toBe(15_000);
  });
});

describe('compareScenarioTco', () => {
  const common = { operatingCosts: 3_000, residualValue: 12_000 };

  it('nominalni TCO = sticanje + obrada + držanje - rezidualna vrednost', () => {
    expect(
      nominalTco({
        acquisitionCost: 22_000,
        processingFee: 200,
        netBenefitVsCash: 0,
        ...common,
      }),
    ).toBe(22_000 + 200 + 3_000 - 12_000);
  });

  it('ekonomski trošak finansiranja = TCO keša - neto korist + obrada; bira najjeftiniji', () => {
    const { scenarios, cheapestScenario } = compareScenarioTco({
      cash: {
        acquisitionCost: 20_000,
        processingFee: 0,
        netBenefitVsCash: 0,
        ...common,
      },
      financed: {
        acquisitionCost: 21_500,
        processingFee: 160,
        netBenefitVsCash: 1_000,
        ...common,
      },
    });
    const cashTco = 20_000 + 3_000 - 12_000;
    expect(scenarios.cash?.economicCost).toBe(cashTco);
    expect(scenarios.financed?.totalCostOfOwnership).toBe(
      21_500 + 160 + 3_000 - 12_000,
    );
    expect(scenarios.financed?.economicCost).toBe(cashTco - 1_000 + 160);
    expect(cheapestScenario).toBe('financed');
  });

  it('kada finansiranje nema prednost, keš je najpovoljniji (i kod jednakog troška)', () => {
    const cash = {
      acquisitionCost: 20_000,
      processingFee: 0,
      netBenefitVsCash: 0,
      ...common,
    };
    expect(
      compareScenarioTco({
        cash,
        self_funding: {
          ...cash,
          acquisitionCost: 21_000,
          netBenefitVsCash: -400,
        },
      }).cheapestScenario,
    ).toBe('cash');
    expect(
      compareScenarioTco({
        cash,
        financed: { ...cash, acquisitionCost: 21_000, netBenefitVsCash: 0 },
      }).cheapestScenario,
    ).toBe('cash');
  });

  it('bez rezidualne vrednosti (nepoznata kategorija) TCO je pun izdatak', () => {
    const { scenarios } = compareScenarioTco({
      cash: {
        acquisitionCost: 20_000,
        processingFee: 0,
        operatingCosts: 1_000,
        residualValue: null,
        netBenefitVsCash: 0,
      },
    });
    expect(scenarios.cash?.totalCostOfOwnership).toBe(21_000);
  });
});
