import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import type { IndexRate } from 'src/common/entities/index-rate.entity';
import {
  assertValidTenure,
  calculateAnnuityPayment,
  calculateDtiPercent,
  futureValueOfMonthlySeries,
  resolveContractAnnualRatePct,
} from './loan-math';

describe('loan-math', () => {
  describe('calculateAnnuityPayment', () => {
    it('računa standardni anuitet (10.000 €, 6%, 12 meseci)', () => {
      expect(calculateAnnuityPayment(10_000, 6, 12)).toBeCloseTo(860.66, 2);
    });

    it('pri kamati 0% vraća linearnu otplatu glavnice, a ne NaN/Infinity', () => {
      const payment = calculateAnnuityPayment(12_000, 0, 24);
      expect(Number.isFinite(payment)).toBe(true);
      expect(payment).toBe(500);
    });

    it('je neprekidna oko 0% (vrlo mala stopa je blizu linearne otplate)', () => {
      expect(calculateAnnuityPayment(12_000, 0.0001, 24)).toBeCloseTo(500, 1);
    });

    it('vraća 0 kada je glavnica 0 (učešće = cena)', () => {
      expect(calculateAnnuityPayment(0, 5, 12)).toBe(0);
    });

    it('odbija negativnu glavnicu (učešće veće od cene)', () => {
      expect(() => calculateAnnuityPayment(-1, 5, 12)).toThrow(
        BusinessValidationException,
      );
    });

    it.each([0, -12, 12.5, Number.NaN])(
      'odbija neispravan rok: %p',
      (months) => {
        expect(() => calculateAnnuityPayment(1000, 5, months)).toThrow(
          BusinessValidationException,
        );
      },
    );

    it('odbija NaN kamatnu stopu', () => {
      expect(() => calculateAnnuityPayment(1000, Number.NaN, 12)).toThrow(
        BusinessValidationException,
      );
    });
  });

  describe('assertValidTenure', () => {
    it('prihvata ceo pozitivan broj meseci', () => {
      expect(() => assertValidTenure(1)).not.toThrow();
    });
  });

  describe('futureValueOfMonthlySeries', () => {
    it('pri stopi 0 je zbir uplata', () => {
      expect(futureValueOfMonthlySeries(100, 0, 12)).toBe(1200);
    });

    it('odgovara zbiru pojedinačno ukamaćenih uplata', () => {
      const r = 0.005;
      let expected = 0;
      for (let k = 1; k <= 12; k++) expected += 100 * Math.pow(1 + r, 12 - k);
      expect(futureValueOfMonthlySeries(100, r, 12)).toBeCloseTo(expected, 8);
    });

    it('vraća 0 za prazan niz', () => {
      expect(futureValueOfMonthlySeries(100, 0.01, 0)).toBe(0);
    });
  });

  describe('calculateDtiPercent', () => {
    it('računa DTI u procentima', () => {
      expect(calculateDtiPercent(400, 1000)).toBe(40);
    });

    it.each([0, -500, Number.NaN])(
      'vraća null (ne Infinity) kada prihod nije pozitivan: %p',
      (income) => {
        expect(calculateDtiPercent(400, income)).toBeNull();
      },
    );

    it('vraća null kada dug nije konačan broj', () => {
      expect(calculateDtiPercent(Number.NaN, 1000)).toBeNull();
    });

    it('nema zaduženja: DTI 0', () => {
      expect(calculateDtiPercent(0, 1000)).toBe(0);
    });
  });

  describe('resolveContractAnnualRatePct', () => {
    const index = { current_value: 3.5 } as IndexRate;

    it('fiksna stopa: samo nominalna (decimal iz baze dolazi kao string)', () => {
      expect(
        resolveContractAnnualRatePct({
          nominal_interest_rate: '4.25' as unknown as number,
          is_variable: false,
          index_rate_ref: index,
        }),
      ).toBe(4.25);
    });

    it('varijabilna stopa: nominalna + indeks', () => {
      expect(
        resolveContractAnnualRatePct({
          nominal_interest_rate: 2,
          is_variable: true,
          index_rate_ref: index,
        }),
      ).toBe(5.5);
    });

    it('varijabilna bez indeksa: samo nominalna', () => {
      expect(
        resolveContractAnnualRatePct({
          nominal_interest_rate: 2,
          is_variable: true,
          index_rate_ref: null,
        }),
      ).toBe(2);
    });

    it('odbija nedefinisanu stopu', () => {
      expect(() =>
        resolveContractAnnualRatePct({
          nominal_interest_rate: undefined as unknown as number,
          is_variable: false,
          index_rate_ref: null,
        }),
      ).toThrow(BusinessValidationException);
    });
  });
});
