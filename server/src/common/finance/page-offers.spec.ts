import { AssetType } from 'src/common/entities/asset.entity';
import { ProductType } from 'src/common/entities/financial-product.entity';
import type { ProductEligibility } from 'src/common/entities/product-eligibility.entity';
import { calculatePageOffers, type PageOffer } from './page-offers';
import { calculateVehicleCost } from './vehicle-cost';
import { FuelType } from 'src/common/entities/vehicles.entity';

const rule = (changes: Partial<ProductEligibility> = {}) =>
  ({
    asset_type: AssetType.VEHICLE,
    is_allowed: true,
    ...changes,
  }) as ProductEligibility;

const offer = (changes: Partial<PageOffer> = {}): PageOffer => ({
  id: 'lizing',
  providerName: 'Kuća',
  productType: ProductType.FINANCIAL_LEASE,
  annualRatePct: 6,
  effectiveRatePct: 7,
  isVariable: false,
  processingFeePct: 1,
  minDownPaymentPct: 20,
  maxTenureMonths: 60,
  rules: [rule()],
  ...changes,
});
const terms = {
  price: 20000,
  vehicleAgeYears: 0,
  downPaymentPct: 20,
  months: 48,
};
const reasonFor = (changes: Partial<PageOffer>, change = {}) =>
  calculatePageOffers([offer(changes)], { ...terms, ...change }).unavailable[0]
    ?.reason;

describe('calculatePageOffers', () => {
  it('daje ratu, obradu i ukupan iznos finansijskog lizinga', () => {
    const { available, unavailable } = calculatePageOffers([offer()], terms);
    expect(unavailable).toEqual([]);
    // Anuitet za 16.000 € uz 6% na 48 meseci.
    expect(available[0]).toMatchObject({
      isRental: false,
      monthlyPayment: 375.76,
      downPayment: 4000,
      processingFee: 160,
    });
    expect(available[0].totalPaid).toBeCloseTo(4160 + 375.76 * 48, 0);
    expect(available[0].totalInterest).toBeCloseTo(375.76 * 48 - 16000, 0);
  });

  it('daje istu ratu kao javni kalkulator', () => {
    const calculator = calculateVehicleCost({
      ...terms,
      fuelType: FuelType.PETROL,
      annualKm: 15000,
      financialLeaseRatePct: 6,
    }).options.find(({ key }) => key === 'financial_lease');
    const { available } = calculatePageOffers([offer()], terms);
    expect(available[0].monthlyPayment).toBeCloseTo(
      calculator!.monthlyPayment,
      2,
    );
  });

  it('zakup je jeftiniji od otplate, ali ide posle nje', () => {
    const { available } = calculatePageOffers(
      [
        offer({ id: 'zakup', productType: ProductType.OPERATING_LEASE }),
        offer(),
      ],
      terms,
    );
    expect(available.map(({ id }) => id)).toEqual(['lizing', 'zakup']);
    expect(available[1].isRental).toBe(true);
    expect(available[1].monthlyPayment).toBeLessThan(
      available[0].monthlyPayment,
    );
  });

  it('objašnjava zašto ponuda ne važi', () => {
    expect(reasonFor({}, { downPaymentPct: 10 })).toBe(
      'Potrebno je učešće od najmanje 20%.',
    );
    expect(reasonFor({}, { months: 72 })).toBe('Najduži rok je 60 meseci.');
    expect(reasonFor({ rules: [rule({ min_asset_value: 25000 })] })).toBe(
      'Za vozila od 25.000 €.',
    );
    expect(reasonFor({ rules: [rule({ max_asset_value: 15000 })] })).toBe(
      'Za vozila do 15.000 €.',
    );
    expect(
      reasonFor(
        { rules: [rule({ max_asset_age: 5 })] },
        { vehicleAgeYears: 6 },
      ),
    ).toBe('Za vozila stara najviše 5 god.');
    expect(
      reasonFor(
        { productType: ProductType.OPERATING_LEASE },
        { downPaymentPct: 85 },
      ),
    ).toBe('Učešće je veće od cene celog zakupa.');
  });

  it('ne prikazuje ponude koje nisu za vozila', () => {
    const rules = [
      rule({ asset_type: AssetType.PROPERTY }),
      rule({ is_allowed: false }),
    ];
    expect(calculatePageOffers([offer({ rules })], terms)).toEqual({
      available: [],
      unavailable: [],
    });
  });
});
