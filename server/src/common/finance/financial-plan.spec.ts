import {
  buildFinancialPlan,
  monthLabel,
  type FinancialPlanInput,
  type PlanVehicle,
} from './financial-plan';
import { resolveInvestmentCostRates } from './investment-account';

const vehicle: PlanVehicle = {
  name: 'Golf',
  isRental: false,
  isSelfFunding: false,
  isFullySelfSustained: false,
  depletedMonth: null,
  assetPrice: 20_000,
  downPayment: 4_000,
  processingFee: 160,
  monthlyPayment: 300,
  months: 60,
  holdingCost: 80,
  valueAtEnd: 9_000,
  moneyAtEnd: 21_000,
  advantageVsCash: 1_000,
  coveredFromMonth: 14,
  maxDtiAllowed: 0.45,
  betterWay: null,
};

const input: FinancialPlanInput = {
  now: new Date('2026-12-29T12:00:00Z'),
  isCompany: false,
  income: {
    monthlyNetIncome: 1_500,
    externalMonthlyDebt: 100,
    creditLimitsMonthly: 0,
    source: 'individual',
  },
  savings: 10_000,
  quiz: 'ok',
  vehicle,
  financings: [],
  expectedReturnPct: 6,
  costs: resolveInvestmentCostRates(),
};

const plan = (overrides: Partial<FinancialPlanInput> = {}) =>
  buildFinancialPlan({ ...input, ...overrides });
const titles = (overrides: Partial<FinancialPlanInput> = {}) =>
  plan(overrides).steps.map(({ title }) => title);

describe('monthLabel', () => {
  it('prelazi u narednu godinu, i kada mesec nema toliko dana', () => {
    expect(monthLabel(input.now, 0)).toBe('decembar 2026.');
    expect(monthLabel(new Date('2026-12-31T12:00:00Z'), 2)).toBe(
      'februar 2027.',
    );
  });
});

describe('buildFinancialPlan', () => {
  it('stanje danas', () => {
    expect(plan().today).toEqual({
      monthlyIncome: 1_500,
      obligations: 100,
      freeMonthly: 1_400,
      debtSharePct: (100 / 1_500) * 100,
      savings: 10_000,
      reserveMonths: 100,
    });
  });

  it('kada je sve u redu ostaju samo koraci otplate, po datumu', () => {
    const { steps } = plan();
    expect(steps.map(({ when }) => when)).toEqual([
      'decembar 2026.',
      'februar 2028.',
      'decembar 2031.',
      'Svake godine',
    ]);
    expect(steps[2].text).toContain('9.000 €');
  });

  it('rezerva: šest meseci svih rata, posle učešća i obrade', () => {
    // 6 × (100 + 300) + 4.160 − 5.000 = 1.560; odvaja se 700 mesečno.
    const step = plan({ savings: 5_000 }).steps[0];
    expect(step.title).toBe('Odvojite još 1.560 €');
    expect(step.text).toContain('700 €');
    expect(step.text).toContain('3 meseca');
    expect(titles({ savings: 6_560 })[0]).toContain('Početak otplate');
  });

  it('prevelika rata: najveća prihvatljiva po sadašnjem prihodu', () => {
    const result = plan({
      income: { ...input.income, monthlyNetIncome: 800 },
    });
    expect(result.capacity?.zone).toBe('over');
    // 800 × 45% − 100.
    expect(result.steps[0].title).toBe('Ne potpisujte pod ovim uslovima');
    expect(result.steps[0].text).toContain('do 260 €');
  });

  it('dugovi preko granice: za novu ratu nema mesta', () => {
    expect(
      plan({
        income: {
          ...input.income,
          monthlyNetIncome: 800,
          externalMonthlyDebt: 500,
        },
      }).steps[0].text,
    ).toContain('nema mesta');
  });

  it('traži podatke koji nedostaju', () => {
    const { steps, today, capacity } = plan({
      savings: null,
      income: { ...input.income, monthlyNetIncome: null },
    });
    expect(steps[0].title).toBe('Dopunite profil');
    expect(steps[0].text).toContain('prihod i ušteđevinu');
    expect(today.reserveMonths).toBeNull();
    expect(capacity?.zone).toBeNull();
  });

  it('praćena finansiranja: refinansiranje i datum poslednje rate', () => {
    const result = plan({
      vehicle: null,
      financings: [
        {
          name: 'Stari auto',
          monthlyPayment: 200,
          monthsLeft: 13,
          refinancing: { providerName: 'Banka A', ratePct: 7.5, saving: 640 },
        },
      ],
    });
    expect(result.steps[0]).toMatchObject({
      when: 'Sada',
      title: 'Zamenite jeftinijim: Stari auto',
    });
    expect(result.steps).toContainEqual(
      expect.objectContaining({
        when: 'januar 2028.',
        title: 'Otplaćeno: Stari auto',
      }),
    );
    expect(result.later).toBeNull();
  });

  it('upitnik i bolji način kupovine', () => {
    expect(titles({ quiz: 'missing' })).toContain('Popunite upitnik o riziku');
    expect(titles({ quiz: 'expired' })).toContain('Ponovite upitnik o riziku');
    const better = (difference: number) =>
      titles({
        vehicle: {
          ...vehicle,
          betterWay: { label: 'kredit', difference, vehicleReturned: false },
        },
      });
    expect(better(500)).toContain('Razmislite i o drugom načinu');
    expect(better(50)).not.toContain('Razmislite i o drugom načinu');
  });

  it('zakup se vraća, bez vrednosti vozila', () => {
    const { steps } = plan({
      vehicle: { ...vehicle, isRental: true, coveredFromMonth: null },
    });
    const last = steps[steps.length - 2];
    expect(last.title).toBe('Vraćate vozilo');
    expect(last.text).not.toContain('9.000');
  });
});

describe('posle poslednje rate', () => {
  it('ulaže se iznos rate; ishodi rastu sa prinosom', () => {
    const later = plan().later;
    expect(later).toMatchObject({ startMoney: 0, monthlyAmount: 300 });
    const [five, ten] = later?.outcomes ?? [];
    expect(five.saved).toBe(18_000);
    expect(ten.saved).toBe(36_000);
    expect(ten.cautious).toBeGreaterThan(ten.saved);
    expect(ten.expected).toBeGreaterThan(ten.cautious);
    // Bez poreza i provizije bi 300 € mesečno uz 6% dalo 49.164 €.
    expect(ten.expected).toBeLessThan(49_164);
    // 5 godina otplate i 10 posle nje.
    expect(ten.expectedToday).toBeCloseTo(ten.expected / 1.03 ** 15, 6);
  });

  const selfFunding = { ...vehicle, isSelfFunding: true };

  it('self-funding: rate je plaćao portfolio, pa raste samo ono što ostane', () => {
    expect(
      plan({ vehicle: { ...selfFunding, isFullySelfSustained: true } }).later,
    ).toMatchObject({ startMoney: 21_000, monthlyAmount: 0 });
  });

  it('potrošen portfolio: rate prelaze na korisnika', () => {
    const { later, steps } = plan({
      savings: 25_000,
      vehicle: { ...selfFunding, depletedMonth: 40, moneyAtEnd: 0 },
    });
    expect(later).toMatchObject({ startMoney: 0, monthlyAmount: 300 });
    expect(steps.map(({ title }) => title)).toContain('Rate prelaze na vas');
  });

  it('self-funding traži celu cenu vozila', () => {
    const vehicleInPlan = { ...selfFunding, isFullySelfSustained: true };
    expect(titles({ vehicle: vehicleInPlan })).toContain(
      'Self-funding traži više novca',
    );
    expect(titles({ vehicle: vehicleInPlan, savings: 25_000 })).not.toContain(
      'Self-funding traži više novca',
    );
  });

  it('bez poznatog prinosa nema projekcije', () => {
    expect(plan({ expectedReturnPct: null }).later).toBeNull();
  });
});
