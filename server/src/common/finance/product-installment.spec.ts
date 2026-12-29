import { ProductType } from 'src/common/entities/financial-product.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { calculateAnnuityPayment } from './loan-math';
import { calculateProductInstallment } from './product-installment';
import { estimateOperatingLeasePayment } from './vehicle-cost';

const terms = { principal: 18_000, annualRatePct: 6, months: 48 };
const lease = {
  ...terms,
  productType: ProductType.OPERATING_LEASE,
  residualValue: 11_000,
};

describe('calculateProductInstallment', () => {
  it.each([
    ProductType.CASH_LOAN,
    ProductType.FINANCIAL_LEASE,
    ProductType.MORTGAGE,
  ])('%s otplaćuje celu glavnicu, bez obzira na preostalu vrednost', (type) => {
    const result = calculateProductInstallment({ ...lease, productType: type });
    expect(result.monthlyPayment).toBe(calculateAnnuityPayment(18_000, 6, 48));
    expect(result.totalInterest).toBeCloseTo(
      result.monthlyPayment * 48 - 18_000,
      8,
    );
    expect(result.returnedValue).toBe(0);
  });

  it('zakup: rate i vraćeno vozilo tačno zatvaraju dug', () => {
    const { monthlyPayment, totalInterest, returnedValue } =
      calculateProductInstallment(lease);
    let balance = 18_000;
    let interest = 0;
    for (let month = 1; month <= 48; month++) {
      const accrued = balance * 0.005;
      interest += accrued;
      balance += accrued - monthlyPayment;
    }
    expect(balance).toBeCloseTo(returnedValue, 6);
    expect(totalInterest).toBeCloseTo(interest, 6);
    expect(monthlyPayment).toBeLessThan(calculateAnnuityPayment(18_000, 6, 48));
  });

  it('daje istu ratu kao javni kalkulator', () => {
    expect(calculateProductInstallment(lease).monthlyPayment).toBe(
      estimateOperatingLeasePayment(18_000, 11_000, 6, 48),
    );
  });

  it('kamata 0%: plaća se samo pad vrednosti', () => {
    const result = calculateProductInstallment({ ...lease, annualRatePct: 0 });
    expect(result.monthlyPayment).toBeCloseTo(7_000 / 48, 8);
    expect(result.totalInterest).toBeCloseTo(0, 8);
  });

  it('odbija zakup bez procenjene vrednosti na kraju', () => {
    expect(() =>
      calculateProductInstallment({ ...lease, residualValue: null }),
    ).toThrow(BusinessValidationException);
  });

  it('odbija učešće veće od cene celog zakupa', () => {
    expect(() =>
      calculateProductInstallment({ ...lease, principal: 8_000 }),
    ).toThrow('Smanjite učešće');
  });
});
