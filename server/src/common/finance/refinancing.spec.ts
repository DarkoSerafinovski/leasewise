import {
  findBestRefinancing,
  getCurrentDebt,
  getRefinancingLimit,
  monthsBetween,
  type CurrentDebt,
  type RefinancingOffer,
  type TrackedDebt,
} from './refinancing';

const day = (text: string) => new Date(`${text}T12:00:00Z`);

const debt: TrackedDebt = {
  remainingDebt: 20_000,
  monthsLeft: 48,
  annualRatePct: 11,
  isVariable: false,
  isCompany: false,
  referenceDate: day('2026-01-15'),
};

const offer: RefinancingOffer = {
  productId: 'a',
  providerName: 'Banka A',
  annualRatePct: 8.5,
  isVariable: false,
  processingFeePct: 1,
  maxMonths: 71,
  minAmount: 1_000,
  maxAmount: 50_000,
};

const today = (overrides: Partial<TrackedDebt> = {}): CurrentDebt => {
  const current = getCurrentDebt({ ...debt, ...overrides }, day('2026-01-15'));
  if (!current) throw new Error('otplaćeno');
  return current;
};

describe('monthsBetween', () => {
  it.each([
    ['2026-01-15', '2026-02-14', 0],
    ['2026-01-15', '2026-02-15', 1],
    ['2026-01-31', '2026-02-28', 1],
    ['2026-01-31', '2026-02-27', 0],
    ['2026-11-15', '2027-02-20', 3],
    ['2026-02-15', '2026-01-15', 0],
  ])('%s → %s: %d', (from, to, months) => {
    expect(monthsBetween(day(from), day(to))).toBe(months);
  });
});

describe('getCurrentDebt', () => {
  it('na dan unosa vraća uneto stanje', () => {
    expect(today()).toMatchObject({
      monthsLeft: 48,
      remainingDebt: 20_000,
      monthlyPayment: 516.91,
    });
  });

  it('dug opada, a rata ostaje ista', () => {
    const later = getCurrentDebt(debt, day('2027-01-15'));
    expect(later?.monthsLeft).toBe(36);
    expect(later?.monthlyPayment).toBe(today().monthlyPayment);
    // 516,91 mesečno, 36 meseci, 11%.
    expect(later?.remainingDebt).toBeCloseTo(15_789, -1);
  });

  it('posle poslednje rate nema duga', () => {
    expect(getCurrentDebt(debt, day('2030-01-15'))).toBeNull();
  });

  it('naknada: zakon za fizička lica, ugovor za firme, bez nje kod promenljive', () => {
    // 1% dela preko 1.200.000 RSD.
    expect(today().exitFee).toBeCloseTo((20_000 - 1_200_000 / 117.2) / 100, 1);
    expect(today({ isVariable: true }).exitFee).toBe(0);
    expect(today({ isCompany: true }).exitFee).toBe(600);
  });
});

describe('findBestRefinancing', () => {
  it('ušteda je razlika svih rata umanjena za naknadu i obradu', () => {
    const current = today();
    const best = findBestRefinancing(current, false, [offer]);
    expect(best?.newLoanFee).toBe(200);
    expect(best?.saving).toBeCloseTo(
      (current.monthlyPayment - (best?.monthlyPayment ?? 0)) * 48 -
        current.exitFee -
        200,
      0,
    );
    expect(best?.isWorthwhile).toBe(true);
  });

  it('bira ponudu sa najvećom uštedom, a ne sa najnižom kamatom', () => {
    const best = findBestRefinancing(today(), false, [
      {
        ...offer,
        productId: 'skupa obrada',
        annualRatePct: 8.4,
        processingFeePct: 5,
      },
      offer,
    ]);
    expect(best?.productId).toBe('a');
  });

  it.each([
    ['kratak rok', { maxMonths: 47 }],
    ['premali iznos', { maxAmount: 19_000 }],
    ['preveliki najmanji iznos', { minAmount: 25_000 }],
    ['promenljiva umesto fiksne', { isVariable: true }],
  ])('preskače ponudu: %s', (_, overrides) => {
    expect(
      findBestRefinancing(today(), false, [{ ...offer, ...overrides }]),
    ).toBeNull();
  });

  it('promenljiva se nudi onome ko je već ima', () => {
    expect(
      findBestRefinancing(today({ isVariable: true }), true, [
        { ...offer, isVariable: true },
      ]),
    ).not.toBeNull();
  });

  it('mala ili negativna ušteda ne vredi', () => {
    expect(
      findBestRefinancing(today(), false, [{ ...offer, annualRatePct: 10.6 }])
        ?.isWorthwhile,
    ).toBe(false);
  });

  it('na granici kamate ušteda je približno nula', () => {
    const current = today();
    const limit = getRefinancingLimit(current) as number;
    expect(limit).toBeLessThan(11);
    const saving = findBestRefinancing(current, false, [
      { ...offer, annualRatePct: limit },
    ])?.saving as number;
    expect(saving).toBeGreaterThanOrEqual(-0.5);
    expect(saving).toBeLessThan(10);
  });
});
