import { ProductType } from 'src/common/entities/financial-product.entity';
import {
  describeDebtFixes,
  findDebtFixes,
  type FinancingQuote,
} from './debt-fixes';
import { calculateProductInstallment } from './product-installment';

const quote = (changes: Partial<FinancingQuote> = {}): FinancingQuote => ({
  productType: ProductType.FINANCIAL_LEASE,
  assetPrice: 20_000,
  annualRatePct: 6,
  downPaymentPct: 20,
  months: 48,
  maxTenureMonths: 84,
  getResidualValue: () => null,
  ...changes,
});

const find = (
  income: number | null,
  debt = 0,
  changes: Partial<FinancingQuote> = {},
) =>
  findDebtFixes({
    quote: quote(changes),
    monthlyNetIncome: income,
    existingMonthlyDebt: debt,
    targetDtiPct: 45,
  });

const installment = (downPct: number, months: number, price = 20_000) =>
  calculateProductInstallment({
    productType: ProductType.FINANCIAL_LEASE,
    principal: (price * (100 - downPct)) / 100,
    annualRatePct: 6,
    months,
  }).monthlyPayment;

describe('findDebtFixes', () => {
  it('ne predlaže ništa kada rata staje ili prihod nije poznat', () => {
    expect(find(2_000)).toBeNull();
    expect(find(null)).toBeNull();
    expect(find(0)).toBeNull();
  });

  it('daje najmanje učešće i najkraći rok koji su sami dovoljni', () => {
    // Rata je oko 376 €, a dozvoljeno je 315 €.
    const fixes = find(700)!;
    const { downPayment, term } = fixes;

    expect(downPayment!.months).toBe(48);
    expect(installment(downPayment!.downPaymentPct, 48)).toBeLessThanOrEqual(
      315,
    );
    expect(installment(downPayment!.downPaymentPct - 1, 48)).toBeGreaterThan(
      315,
    );
    expect(downPayment!.interestChange).toBeLessThan(0);

    expect(term).toMatchObject({ downPaymentPct: 20, months: 60 });
    expect(term!.monthlyPayment).toBeCloseTo(installment(20, 60), 2);
    expect(term!.interestChange).toBeGreaterThan(0);
    expect(fixes.both).toBeNull();
  });

  it('spaja učešće i rok kada nijedno nije dovoljno samo', () => {
    // Dozvoljeno je 45 €: ni 90% učešća na 48 meseci ni 84 meseca nisu dovoljni.
    const fixes = find(100)!;
    expect(fixes.downPayment).toBeNull();
    expect(fixes.term).toBeNull();
    expect(fixes.both!.months).toBe(84);
    expect(fixes.both!.monthlyPayment).toBeLessThanOrEqual(45);
  });

  it('ne predlaže rok duži od najdužeg u ponudi', () => {
    expect(find(700, 0, { maxTenureMonths: 48 })!.term).toBeNull();
    expect(find(700, 0, { maxTenureMonths: 59 })!.term!.months).toBe(59);
  });

  it('računa koliko dugova treba zatvoriti', () => {
    const fixes = find(1_000, 200)!;
    const remaining = 200 - fixes.debtToClose!;
    expect(remaining + installment(20, 48)).toBeLessThanOrEqual(450);
    expect(remaining + installment(20, 48)).toBeGreaterThan(449.98);
    // Bez dugova nema šta da se zatvori.
    expect(find(700)!.debtToClose).toBeNull();
  });

  it('daje cenu vozila koja staje uz iste uslove', () => {
    const price = find(700)!.maxVehiclePrice!;
    expect(installment(20, 48, price)).toBeLessThanOrEqual(315);
    expect(installment(20, 48, price + 100)).toBeGreaterThan(315);
  });

  it('kada dugovi sami prelaze granicu, ostaje samo njihovo zatvaranje', () => {
    const fixes = find(1_000, 500)!;
    expect(fixes).toMatchObject({
      downPayment: null,
      term: null,
      both: null,
      maxVehiclePrice: null,
    });
    expect(fixes.debtToClose).toBeCloseTo(50 + installment(20, 48), 1);
  });

  it('kod zakupa računa samo pad vrednosti i preskače nemoguće učešće', () => {
    const rental = {
      productType: ProductType.OPERATING_LEASE,
      getResidualValue: (months: number) => 20_000 * (1 - months / 120),
    };
    const fixes = find(200, 0, rental)!;
    const best = fixes.downPayment!;
    const { monthlyPayment } = calculateProductInstallment({
      productType: ProductType.OPERATING_LEASE,
      principal: (20_000 * (100 - best.downPaymentPct)) / 100,
      annualRatePct: 6,
      months: 48,
      residualValue: rental.getResidualValue(48),
    });
    expect(best.monthlyPayment).toBeCloseTo(monthlyPayment, 2);
    expect(monthlyPayment).toBeGreaterThan(0);
    expect(monthlyPayment).toBeLessThanOrEqual(90);
  });
});

describe('describeDebtFixes', () => {
  it('cenu vozila pominje samo kada drugi uslovi ne pomažu', () => {
    expect(describeDebtFixes(find(700)!).join(' ')).not.toContain('vozilo do');
    const stuck = { ...find(700)!, downPayment: null, term: null };
    expect(describeDebtFixes(stuck).join(' ')).toContain('vozilo do');
  });
});
