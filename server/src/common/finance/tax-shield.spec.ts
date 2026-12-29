import { calculateTaxShield, type TaxShieldInput } from './tax-shield';

const input = (overrides: Partial<TaxShieldInput> = {}): TaxShieldInput => ({
  isRental: false,
  assetPrice: 20_000,
  residualValue: 11_000,
  totalInterest: 2_800,
  processingFee: 200,
  annualRatePct: 6,
  rules: { vat_deductible_pct: '0.00', expense_recognition_pct: '100.00' },
  isVatPayer: true,
  ...overrides,
});

describe('calculateTaxShield: kredit i finansijski lizing', () => {
  it('otplata glavnice nije rashod: razlika prema kešu je 15% kamate i obrade', () => {
    const s = calculateTaxShield(input());
    expect(s.cash).toEqual({ vat: 0, incomeTax: 1_350, total: 1_350 });
    expect(s.financed.total).toBeCloseTo((9_000 + 3_000) * 0.15);
    expect(s.savingsVsCash).toBeCloseTo(450);
    expect(s.financingCostAfterTax).toBeCloseTo(2_550);
  });

  it('kamata posle poreza je ugovorna umanjena za 15% priznatog dela', () => {
    expect(calculateTaxShield(input()).afterTaxRatePct).toBeCloseTo(5.1);
    const partial = calculateTaxShield(
      input({
        rules: { vat_deductible_pct: 0, expense_recognition_pct: 50 },
      }),
    );
    expect(partial.afterTaxRatePct).toBeCloseTo(6 * (1 - 0.075));
    // Amortizacija vozila ne zavisi od pravila proizvoda.
    expect(partial.cash.total).toBeCloseTo(1_350);
  });

  it('finansiranje i posle poreza košta: ušteda je uvek manja od troška', () => {
    const s = calculateTaxShield(
      input({
        rules: { vat_deductible_pct: 100, expense_recognition_pct: 100 },
      }),
    );
    expect(s.savingsVsCash).toBeLessThan(s.financingCost);
    expect(s.financingCostAfterTax).toBeGreaterThan(0);
  });

  it('odbitak PDV-a je isti kao kod keša, jer na kamatu nema PDV-a', () => {
    const s = calculateTaxShield(
      input({
        rules: { vat_deductible_pct: 100, expense_recognition_pct: 100 },
      }),
    );
    expect(s.cash.vat).toBeCloseTo(1_500);
    expect(s.financed.vat).toBeCloseTo(1_500);
    expect(s.cash.incomeTax).toBeCloseTo(7_500 * 0.15);
    expect(s.savingsVsCash).toBeCloseTo(450);
  });

  it('nepoznata vrednost na kraju: računa se samo trošak finansiranja', () => {
    const s = calculateTaxShield(input({ residualValue: null }));
    expect(s.vehicleValueIncluded).toBe(false);
    expect(s.cash.total).toBe(0);
    expect(s.savingsVsCash).toBeCloseTo(450);
  });

  it('bez kamate i obrade nema razlike u odnosu na keš', () => {
    const s = calculateTaxShield(
      input({ totalInterest: 0, processingFee: 0, annualRatePct: 0 }),
    );
    expect(s.savingsVsCash).toBe(0);
    expect(s.afterTaxRatePct).toBe(0);
  });
});

describe('calculateTaxShield: operativni lizing', () => {
  it('cela zakupnina je rashod, a razlika prema kešu je opet samo na kamati', () => {
    const s = calculateTaxShield(input({ isRental: true }));
    expect(s.financed.incomeTax).toBeCloseTo(12_000 * 0.15);
    expect(s.savingsVsCash).toBeCloseTo(450);
    expect(s.afterTaxRatePct).toBeCloseTo(5.1);
  });

  it('PDV je sadržan u celoj zakupnini, pa se odbija i na delu kamate', () => {
    const s = calculateTaxShield(
      input({
        isRental: true,
        rules: { vat_deductible_pct: 100, expense_recognition_pct: 100 },
      }),
    );
    expect(s.financed.vat).toBeCloseTo(2_000);
    expect(s.savingsVsCash).toBeCloseTo(500 + 2_500 * 0.15);
  });

  it('delimično priznata zakupnina može da bude nepovoljnija od keša', () => {
    const s = calculateTaxShield(
      input({
        isRental: true,
        rules: { vat_deductible_pct: 0, expense_recognition_pct: 50 },
      }),
    );
    expect(s.savingsVsCash).toBeCloseTo(6_000 * 0.15 - 1_350);
    expect(s.afterTaxRatePct).toBeGreaterThan(6);
  });
});

describe('calculateTaxShield: granice', () => {
  it('firma koja nije u sistemu PDV-a nema uštedu na PDV-u', () => {
    const s = calculateTaxShield(
      input({
        isVatPayer: false,
        rules: { vat_deductible_pct: 100, expense_recognition_pct: 100 },
      }),
    );
    expect(s.cash.vat).toBe(0);
    expect(s.financed.vat).toBe(0);
  });

  it('procenti van 0–100 i neispravne vrednosti se ograničavaju', () => {
    const s = calculateTaxShield(
      input({
        rules: { vat_deductible_pct: 250, expense_recognition_pct: 'abc' },
      }),
    );
    expect(s.vatDeductiblePct).toBe(100);
    expect(s.expenseRecognitionPct).toBe(0);
    expect(s.savingsVsCash).toBeCloseTo(0);
  });

  it('vozilo koje ne gubi vrednost nema amortizaciju', () => {
    const s = calculateTaxShield(input({ residualValue: 25_000 }));
    expect(s.cash.total).toBe(0);
  });
});
