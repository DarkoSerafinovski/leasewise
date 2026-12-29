import {
  assessCreditCapacity,
  getDebtTargetPct,
  assessSuitability,
  calculatePortfolioRiskScore,
  resolveIncomeAndExternalDebt,
  type IncomeAndDebt,
  type InvestmentProfileSnapshot,
} from './suitability';

describe('resolveIncomeAndExternalDebt', () => {
  it('fizičko lice: neto plata i eksterni dug', () => {
    expect(
      resolveIncomeAndExternalDebt({
        individualProfile: {
          monthly_net_income: '2000.00',
          external_monthly_debt: '150.00',
        },
      }),
    ).toEqual({
      monthlyNetIncome: 2000,
      externalMonthlyDebt: 150,
      creditLimitsMonthly: 0,
      source: 'individual',
    });
  });

  it('pravno lice: EBITDA / 12', () => {
    expect(
      resolveIncomeAndExternalDebt({
        businessProfile: { ebitda: 120_000, external_monthly_debt: 1_000 },
      }),
    ).toEqual({
      monthlyNetIncome: 10_000,
      externalMonthlyDebt: 1_000,
      creditLimitsMonthly: 0,
      source: 'business',
    });
  });

  it('bez profila: prihod nije poznat', () => {
    expect(resolveIncomeAndExternalDebt({})).toEqual({
      monthlyNetIncome: null,
      externalMonthlyDebt: 0,
      creditLimitsMonthly: 0,
      source: 'none',
    });
  });

  it('5% limita kartica i minusa je mesečna obaveza', () => {
    expect(
      resolveIncomeAndExternalDebt({
        individualProfile: {
          monthly_net_income: 1_000,
          external_monthly_debt: 100,
          credit_limits: '2000.00',
        },
      }),
    ).toMatchObject({ externalMonthlyDebt: 200, creditLimitsMonthly: 100 });
  });

  it('firma: porez iz neto dobiti umanjuje zaradu, a gubitak ne', () => {
    const income = (net_profit: number | null) =>
      resolveIncomeAndExternalDebt({
        businessProfile: {
          ebitda: 120_000,
          net_profit,
          external_monthly_debt: 0,
        },
      }).monthlyNetIncome;
    // 68.000 € posle 15% poreza znači 12.000 € poreza.
    expect(income(68_000)).toBeCloseTo(9_000);
    expect(income(null)).toBe(10_000);
    expect(income(-5_000)).toBe(10_000);
  });
});

describe('assessCreditCapacity', () => {
  it('firma: zona zavisi od DSCR-a, a ne od granice ponude', () => {
    const assess = (newInstallment: number) =>
      assessCreditCapacity({
        monthlyNetIncome: 3_000,
        existingMonthlyDebt: 0,
        newInstallment,
        maxDtiAllowed: 0.45,
        source: 'business',
      });
    expect(assess(2_000)).toMatchObject({ zone: 'ok', dscr: 1.5 });
    expect(assess(2_400)).toMatchObject({
      zone: 'caution',
      dscr: 1.25,
      minDscr: 1.25,
    });
    // 1,2495 se ne prikazuje kao dovoljnih 1,25.
    expect(assess(2_401)).toMatchObject({ zone: 'over', dscr: 1.24 });
    expect(assess(2_400).maxAffordableInstallment).toBeCloseTo(2_400);
    expect(assess(0).dscr).toBeNull();
  });

  it('računa DTI sa novom ratom i najveću prihvatljivu ratu', () => {
    const c = assessCreditCapacity({
      monthlyNetIncome: 2_000,
      existingMonthlyDebt: 200,
      newInstallment: 500,
      maxDtiAllowed: '0.40',
    });
    expect(c.projectedDtiPct).toBeCloseTo(35);
    expect(c.maxDtiAllowedPct).toBeCloseTo(40);
    expect(c.withinLimit).toBe(true);
    expect(c.maxAffordableInstallment).toBeCloseTo(600);
  });

  it('upozorava pre granice ponude, a cilj zavisi od zone', () => {
    const assess = (newInstallment: number, maxDtiAllowed: number) =>
      assessCreditCapacity({
        monthlyNetIncome: 1_000,
        existingMonthlyDebt: 0,
        newInstallment,
        maxDtiAllowed,
      });
    const zones = [400, 401, 450, 451].map((rate) => assess(rate, 0.45));
    expect(zones.map(({ zone }) => zone)).toEqual([
      'ok',
      'caution',
      'caution',
      'over',
    ]);
    expect(getDebtTargetPct(zones[0])).toBeNull();
    expect(getDebtTargetPct(zones[1])).toBeCloseTo(40);
    expect(getDebtTargetPct(zones[3])).toBeCloseTo(45);
    // Kod niže granice upozorenje kreće pre nje, a ne na 40%.
    expect(assess(360, 0.4).zone).toBe('caution');
  });

  it('prekoračen limit i dug veći od limita (najveća rata nije negativna)', () => {
    const c = assessCreditCapacity({
      monthlyNetIncome: 1_000,
      existingMonthlyDebt: 500,
      newInstallment: 100,
      maxDtiAllowed: 0.4,
    });
    expect(c.withinLimit).toBe(false);
    expect(c.maxAffordableInstallment).toBe(0);
  });

  it('bez prihoda (0 ili nepoznat) nema DTI-ja ni NaN-a', () => {
    for (const income of [0, null, -100]) {
      const c = assessCreditCapacity({
        monthlyNetIncome: income,
        existingMonthlyDebt: 0,
        newInstallment: 300,
        maxDtiAllowed: 0.4,
      });
      expect(c.projectedDtiPct).toBeNull();
      expect(c.withinLimit).toBeNull();
    }
  });
});

describe('calculatePortfolioRiskScore', () => {
  it('ponderiše rizik klasa alokacijom', () => {
    expect(
      calculatePortfolioRiskScore([
        { asset_class: 'FIXED_INCOME', allocation_pct: 50 },
        { asset_class: 'EQUITY', allocation_pct: 50 },
      ]),
    ).toBeCloseTo((0.25 + 0.7) / 2);
  });

  it('nepoznata klasa je rizična, prazan portfolio daje null', () => {
    expect(
      calculatePortfolioRiskScore([
        { asset_class: 'NFT', allocation_pct: 100 },
      ]),
    ).toBeCloseTo(0.75);
    expect(calculatePortfolioRiskScore([])).toBeNull();
  });
});

describe('assessSuitability', () => {
  const income: IncomeAndDebt = {
    monthlyNetIncome: 3_000,
    externalMonthlyDebt: 0,
    creditLimitsMonthly: 0,
    source: 'individual',
  };
  const moderate: InvestmentProfileSnapshot = {
    riskToleranceName: 'Umeren',
    maxRiskScore: 0.5,
    experienceName: 'Iskusni',
    accessLevel: 3,
    horizonMonths: null,
    lossCapacity: null,
    isExpired: false,
  };
  const bonds = [{ asset_class: 'FIXED_INCOME', allocation_pct: 100 }];
  const base = {
    simulationType: 'financed' as const,
    income,
    newInstallment: 600,
    loanTermMonths: 60,
    maxDtiAllowed: 0.4,
    profile: moderate,
    portfolioAllocations: bonds,
  };

  it('upozorava kada plan traje duže nego što novac može da stoji', () => {
    const assess = (horizonMonths: number | null) =>
      assessSuitability({ ...base, profile: { ...moderate, horizonMonths } });
    expect(assess(60).status).toBe('ok');
    expect(assess(null).status).toBe('ok');
    expect(assess(36).status).toBe('warning');
    expect(assess(36).warnings.join(' ')).toContain('36 meseci');
  });

  it('kod self-fundinga upozorava ko ratu ne može sam da plaća', () => {
    const assess = (
      simulationType: 'financed' | 'self_funding',
      lossCapacity: number,
    ) =>
      assessSuitability({
        ...base,
        simulationType,
        profile: { ...moderate, lossCapacity },
      }).status;
    expect(assess('self_funding', 0)).toBe('warning');
    expect(assess('self_funding', 1)).toBe('warning');
    expect(assess('self_funding', 2)).toBe('ok');
    expect(assess('financed', 0)).toBe('ok');
  });

  it('zastareo upitnik je samo podsetnik i ne menja ocenu', () => {
    const r = assessSuitability({
      ...base,
      profile: { ...moderate, isExpired: true },
    });
    expect(r.status).toBe('ok');
    expect(r.warnings).toHaveLength(1);
  });

  it('upozorava kada je uneta ušteđevina manja od cene vozila', () => {
    const assess = (savings: number | null) =>
      assessSuitability({ ...base, requiredFunds: 20_000, savings });
    expect(assess(20_000).status).toBe('ok');
    expect(assess(null).status).toBe('ok');
    const short = assess(8_000);
    expect(short.status).toBe('warning');
    expect(short.warnings.join(' ')).toContain('8000.00 €');
  });

  it('firmi piše pokrivenost rata, a ne DTI', () => {
    const r = assessSuitability({
      ...base,
      income: { ...income, source: 'business' },
      newInstallment: 2_500,
    });
    expect(r.status).toBe('not_recommended');
    expect(r.credit.dscr).toBe(1.2);
    expect(r.warnings.join(' ')).toContain('1.20 puta');
    expect(r.warnings.join(' ')).not.toContain('DTI');
  });

  it('bez profila i prihoda: status unknown (fallback, ništa se ne blokira)', () => {
    const r = assessSuitability({
      ...base,
      income: {
        monthlyNetIncome: null,
        externalMonthlyDebt: 0,
        creditLimitsMonthly: 0,
        source: 'none',
      },
      profile: null,
    });
    expect(r.status).toBe('unknown');
    expect(r.credit.withinLimit).toBeNull();
    expect(r.investment.riskWithinTolerance).toBeNull();
  });

  it('DTI u limitu i portfolio u toleranciji: ok', () => {
    const r = assessSuitability(base);
    expect(r.status).toBe('ok');
    expect(r.warnings).toEqual([]);
    expect(r.credit.projectedDtiPct).toBeCloseTo(20);
  });

  it('postojeće mesečne rate ulaze u DTI', () => {
    const r = assessSuitability({
      ...base,
      income: { ...income, externalMonthlyDebt: 700 },
    });
    expect(r.credit.existingMonthlyDebt).toBe(700);
    expect(r.credit.projectedDtiPct).toBeCloseTo(((700 + 600) / 3_000) * 100);
    expect(r.status).toBe('not_recommended');
  });

  it('rizik portfolija iznad tolerancije profila: upozorenje', () => {
    const r = assessSuitability({
      ...base,
      portfolioAllocations: [{ asset_class: 'CRYPTO', allocation_pct: 100 }],
    });
    expect(r.status).toBe('warning');
    expect(r.investment.riskWithinTolerance).toBe(false);
    expect(r.warnings.join(' ')).toContain('Umeren');
  });

  it('self-funding uz nizak nivo iskustva: upozorenje (samo za self-funding)', () => {
    const beginner = {
      ...moderate,
      experienceName: 'Početnik',
      accessLevel: 1,
    };
    expect(
      assessSuitability({
        ...base,
        simulationType: 'self_funding',
        profile: beginner,
      }).status,
    ).toBe('warning');
    expect(assessSuitability({ ...base, profile: beginner }).status).toBe('ok');
  });
});
