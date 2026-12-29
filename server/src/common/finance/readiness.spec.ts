import { ProductType } from 'src/common/entities/financial-product.entity';
import {
  assessReadiness,
  combineGrades,
  type EmploymentFacts,
  type ReadinessInput,
} from './readiness';

const NOW = new Date(2026, 11, 28);

const permanent: EmploymentFacts = {
  kind: 'employed',
  since: new Date(2020, 0, 1),
  isPermanent: true,
  hasLoss: false,
};

/** 20.000 €, 20% učešća, 0% kamate, 50 meseci: rata 320 €. */
function input(overrides: Partial<ReadinessInput> = {}): ReadinessInput {
  return {
    quote: {
      productType: ProductType.CASH_LOAN,
      assetPrice: 20_000,
      annualRatePct: 0,
      downPaymentPct: 20,
      months: 50,
      maxTenureMonths: 84,
      getResidualValue: () => 10_000,
    },
    processingFeePct: 1,
    income: {
      monthlyNetIncome: 2_000,
      externalMonthlyDebt: 0,
      creditLimitsMonthly: 0,
      source: 'individual',
    },
    maxDtiAllowed: '0.50',
    savings: 10_000,
    employment: permanent,
    incomeVerified: false,
    now: NOW,
    ...overrides,
  };
}

const withQuote = (quote: Partial<ReadinessInput['quote']>) => ({
  quote: { ...input().quote, ...quote },
});
const withIncome = (income: Partial<ReadinessInput['income']>) => ({
  income: { ...input().income, ...income },
});

function assess(overrides: Partial<ReadinessInput> = {}) {
  const result = assessReadiness(input(overrides));
  if (!result) throw new Error('Očekivana je ocena.');
  const get = (key: string) => {
    const item = result.items.find((i) => i.key === key);
    if (!item) throw new Error(`Nema stavke ${key}.`);
    return item;
  };
  return { result, get };
}

describe('combineGrades', () => {
  it('prosek, ali najviše jedan stepen bolje od najslabije stavke', () => {
    expect(combineGrades(3, [3, 3, 3])).toBe(3);
    expect(combineGrades(3, [3, 3, 2])).toBe(3);
    expect(combineGrades(3, [3, 3, 0])).toBe(1);
  });
  it('rata preko granice ponude sama daje D', () => {
    expect(combineGrades(0, [3, 3, 3])).toBe(0);
  });
  it('stavke bez podatka se preskaču', () => {
    expect(combineGrades(2, [null, null, 2])).toBe(2);
  });
});

describe('assessReadiness', () => {
  it('bez pozitivnog prihoda nema ocene', () => {
    expect(
      assessReadiness(input(withIncome({ monthlyNetIncome: null }))),
    ).toBeNull();
    expect(
      assessReadiness(input(withIncome({ monthlyNetIncome: 0 }))),
    ).toBeNull();
  });

  it.each([
    [1_100, 'A'], // 29%
    [900, 'B'], // 36%
    [700, 'C'], // 46%
    [600, 'D'], // 53%
  ])('opterećenje uz prihod %i € je %s', (monthlyNetIncome, grade) => {
    expect(assess(withIncome({ monthlyNetIncome })).get('burden').grade).toBe(
      grade,
    );
  });

  it('niža granica ponude pomera i ocene opterećenja', () => {
    // Granica 30%, oprez od 25%: 29% više nije A.
    const { get } = assess({
      ...withIncome({ monthlyNetIncome: 1_100 }),
      maxDtiAllowed: '0.30',
    });
    expect(get('burden').grade).toBe('C');
  });

  it('firma: A je zarada koja pokriva rate bar dva puta', () => {
    const grade = (monthlyNetIncome: number) =>
      assess(withIncome({ monthlyNetIncome, source: 'business' })).get('burden')
        .grade;
    expect(grade(640)).toBe('A');
    expect(grade(500)).toBe('B');
    expect(grade(420)).toBe('C');
    expect(grade(380)).toBe('D');
  });

  it.each<[Partial<EmploymentFacts>, string | null]>([
    [{ since: new Date(2025, 11, 28) }, 'A'],
    [{ since: new Date(2025, 11, 29) }, 'B'],
    [{ since: new Date(2026, 10, 1) }, 'C'],
    [{ since: new Date(2020, 0, 1), isPermanent: false }, 'B'],
    [{ since: new Date(2026, 9, 1), isPermanent: false }, 'D'],
    [{ kind: 'self_employed', since: new Date(2024, 11, 1) }, 'B'],
    [{ kind: 'business', since: new Date(2023, 0, 1) }, 'A'],
    [{ kind: 'business', since: new Date(2023, 0, 1), hasLoss: true }, 'C'],
    [{ kind: 'unemployed' }, 'D'],
    [{ since: null }, null],
  ])('sigurnost prihoda %j je %s', (facts, grade) => {
    const { get } = assess({ employment: { ...permanent, ...facts } });
    expect(get('stability').grade).toBe(grade);
  });

  it('rezerva se meri posle učešća i obrade, u mesecima svih rata', () => {
    // Učešće 4.000 i obrada 160; šest rata je 1.920.
    const grade = (savings: number) => assess({ savings }).get('reserve').grade;
    expect(grade(6_080)).toBe('A');
    expect(grade(6_079)).toBe('B');
    expect(grade(4_480)).toBe('C');
    expect(grade(4_000)).toBe('D');
  });

  it('nepoznati podaci daju nepotpunu ocenu i savet da se unesu', () => {
    const { result, get } = assess({ savings: null, employment: null });
    expect(result.isPartial).toBe(true);
    expect(get('reserve').grade).toBeNull();
    expect(get('reserve').advice?.text).toContain('profilu');
    expect(get('stability').grade).toBeNull();
    expect(assess().result.isPartial).toBe(false);
  });

  it('savet za rezervu, kada se primeni, daje obećanu ocenu', () => {
    const { get } = assess({ savings: 4_480 });
    const { advice } = get('reserve');
    expect(advice).toMatchObject({ itemGrade: 'B', terms: null });
    // Tri rate su 960, a ostalo je 320.
    expect(advice?.text).toContain('640');
    const after = assess({ savings: 4_480 + 640 });
    expect(after.get('reserve').grade).toBe('B');
    expect(after.result.overall).toBe(advice?.overall);
  });

  it('savet sa uslovima, kada se primeni, daje obećane ocene', () => {
    let applied = 0;
    for (const monthlyNetIncome of [500, 600, 700, 900]) {
      for (const savings of [null, 5_000, 9_000, 20_000]) {
        for (const downPaymentPct of [5, 15, 20]) {
          const base = {
            ...withIncome({ monthlyNetIncome, externalMonthlyDebt: 40 }),
            savings,
          };
          const { result } = assess({
            ...base,
            ...withQuote({ downPaymentPct, annualRatePct: 6 }),
          });
          for (const { key, advice } of result.items) {
            if (!advice?.terms) continue;
            applied += 1;
            const after = assess({
              ...base,
              ...withQuote({
                annualRatePct: 6,
                downPaymentPct: advice.terms.downPaymentPct,
                months: advice.terms.tenureMonths,
              }),
            });
            expect(after.get(key).grade).toBe(advice.itemGrade);
            expect(after.result.overall).toBe(advice.overall);
            // Savet nikad ne spušta ukupnu ocenu.
            expect(after.result.overall <= result.overall).toBe(true);
          }
        }
      }
    }
    expect(applied).toBeGreaterThan(20);
  });

  it('ne savetuje učešće koje ušteđevina ne pokriva', () => {
    const { get } = assess({ savings: 4_500 });
    const { advice } = get('downPayment');
    expect(advice?.terms).toBeNull();
    // 30% je 6.000 i obrada 140.
    expect(advice?.text).toContain('1.640');
  });

  it('zakup nema stavku učešća, a nemoguć zakup nema ocenu', () => {
    const rental = { productType: ProductType.OPERATING_LEASE };
    const { result } = assess(withQuote(rental));
    expect(result.items.map(({ key }) => key)).toEqual([
      'burden',
      'stability',
      'reserve',
    ]);
    expect(
      assessReadiness(input(withQuote({ ...rental, downPaymentPct: 60 }))),
    ).toBeNull();
  });

  it('niža kamata je odvojena pretpostavka i ne utiče na ocenu', () => {
    expect(assess().result.lowerRate).toBeNull();
    const { result } = assess(withQuote({ annualRatePct: 6 }));
    const rate = 0.055 / 12;
    const payment = (16_000 * rate) / (1 - Math.pow(1 + rate, -50));
    expect(result.lowerRate?.points).toBe(0.5);
    expect(result.lowerRate?.monthlyPayment).toBeCloseTo(payment, 2);
    expect(result.lowerRate?.totalSaving).toBeGreaterThan(0);
  });
});
