import { FuelType } from 'src/common/entities/vehicles.entity';
import {
  breakEvenAnnualReturnPct,
  calculateVehicleCost,
  estimateVehicleResidualValue,
  type PaymentOptionKey,
  type VehicleCostInput,
  type VehicleCostResult,
} from './vehicle-cost';

const base: VehicleCostInput = {
  price: 20_000,
  vehicleAgeYears: 0,
  fuelType: FuelType.PETROL,
  annualKm: 12_000,
  months: 48,
  downPaymentPct: 20,
  consumptionPer100Km: 6,
  energyPrice: 2,
  annualMaintenance: 300,
  annualTires: 120,
  annualRegistration: 240,
  annualKasko: 600,
  residualValue: 11_000,
  loanRatePct: 0,
  financialLeaseRatePct: 6,
  processingFeePct: 0,
};

const option = (result: VehicleCostResult, key: PaymentOptionKey) => {
  const found = result.options.find((o) => o.key === key);
  if (!found) throw new Error(`Nema opcije ${key}`);
  return found;
};

describe('calculateVehicleCost', () => {
  it('sabira pad vrednosti i tekuće troškove za keš', () => {
    const result = calculateVehicleCost(base);
    // Gorivo 1.440 € + ostalo 1.260 € godišnje = 225 € mesečno.
    const cash = option(result, 'cash');
    expect(cash.monthlyOutflow).toBe(225);
    expect(cash.totalCost).toBe(20_000 - 11_000 + 225 * 48);
    expect(cash.costPerKm).toBe(0.41);
    const items = Object.values(result.monthlyBreakdown);
    expect(items.reduce((a, b) => a + b, 0)).toBeCloseTo(cash.costPerMonth, 1);
  });

  it('beskamatni kredit bez obrade košta isto kao keš, uz prag prinosa 0%', () => {
    const result = calculateVehicleCost(base);
    const loan = option(result, 'loan');
    expect(loan.totalCost).toBeCloseTo(option(result, 'cash').totalCost, 0);
    expect(loan.breakEvenReturnPct).toBeCloseTo(0, 2);
  });

  it('prag prinosa je efektivna kamata, a trošak obrade ga podiže', () => {
    const lease = option(calculateVehicleCost(base), 'financial_lease');
    expect(lease.breakEvenReturnPct).toBeCloseTo(6.17, 2);
    const withFee = option(
      calculateVehicleCost({ ...base, processingFeePct: 1 }),
      'financial_lease',
    );
    expect(withFee.breakEvenReturnPct ?? 0).toBeGreaterThan(6.17);
  });

  it('kod operativnog lizinga vozilo se vraća, pa nema preostale vrednosti', () => {
    const result = calculateVehicleCost({
      ...base,
      operatingLeaseMonthly: 300,
      operatingLeaseDownPayment: 1_000,
    });
    const lease = option(result, 'operating_lease');
    expect(lease.keepsVehicle).toBe(false);
    expect(lease.residualValue).toBe(0);
    expect(lease.totalCost).toBe(1_000 + (300 + 225) * 48);
  });

  it('ne naplaćuje dva puta usluge koje su u rati operativnog lizinga', () => {
    const lease = option(
      calculateVehicleCost({
        ...base,
        operatingLeaseMonthly: 400,
        operatingLeaseIncludesServices: true,
      }),
      'operating_lease',
    );
    expect(lease.monthlyOutflow).toBe(400 + 120);
  });

  it('procenjena rata operativnog lizinga daje prag jednak njegovoj stopi', () => {
    const lease = option(calculateVehicleCost(base), 'operating_lease');
    expect(lease.upfront).toBe(0);
    expect(lease.breakEvenReturnPct).toBeCloseTo(6.27, 1);
  });

  it('za starije vozilo operativni lizing postoji samo uz ponudu', () => {
    const old = { ...base, vehicleAgeYears: 8 };
    const result = calculateVehicleCost(old);
    expect(result.options.map((o) => o.key)).not.toContain('operating_lease');
    expect(result.operatingLeaseUnavailableReason).not.toBeNull();
    expect(
      calculateVehicleCost({ ...old, operatingLeaseMonthly: 250 }).options,
    ).toHaveLength(4);
  });

  it('popunjava procene i poštuje unetu nulu', () => {
    const { assumptions } = calculateVehicleCost({
      price: 20_000,
      vehicleAgeYears: 0,
      fuelType: FuelType.ELECTRIC,
      annualKm: 15_000,
      months: 36,
      downPaymentPct: 0,
      annualKasko: 0,
    });
    expect(assumptions.annualKasko).toBe(0);
    expect(assumptions.consumptionPer100Km).toBe(17);
    expect(assumptions.annualMaintenance).toBe(200);
  });

  it('svi iznosi su konačni na granicama unosa', () => {
    for (const annualKm of [1_000, 100_000]) {
      for (const months of [12, 84]) {
        for (const downPaymentPct of [0, 90]) {
          const result = calculateVehicleCost({
            price: 1_000,
            vehicleAgeYears: 0,
            fuelType: FuelType.DIESEL,
            annualKm,
            months,
            downPaymentPct,
          });
          for (const o of result.options) {
            expect(Number.isFinite(o.totalCost)).toBe(true);
            expect(o.monthlyPayment).toBeGreaterThanOrEqual(0);
          }
        }
      }
    }
  });
});

describe('pregled self-fundinga', () => {
  const preview = (investmentReturnPct: number, processingFeePct = 0) => {
    const result = calculateVehicleCost({
      ...base,
      processingFeePct,
      investmentReturnPct,
    });
    if (!result.selfFunding) throw new Error('Nema pregleda self-fundinga');
    return { ...result.selfFunding, result };
  };

  it('postoji samo kada je unet prinos', () => {
    expect(calculateVehicleCost(base).selfFunding).toBeUndefined();
  });

  it('bez prinosa je skuplji od keša tačno za kamatu, obradu i proviziju', () => {
    const { advantageVsCash, result, ...rest } = preview(0, 1);
    const cost = (key: PaymentOptionKey) => option(result, key).totalCost;
    // Razlika preko kamate i obrade je provizija: 0,5% na kupovinu i na prodaju.
    const fees = cost('cash') - cost('financial_lease') - advantageVsCash;
    expect(fees).toBeCloseTo(-rest.portfolioEarnings, 0);
    expect(fees / rest.financedAmount).toBeGreaterThan(0.009);
    expect(fees / rest.financedAmount).toBeLessThan(0.01);
    expect(rest.depletedMonth).not.toBeNull();
    expect(rest.shortfall).toBeCloseTo(rest.totalInterest + fees, 0);
  });

  it('prinos menja ishod: dovoljno visok pokriva sve rate', () => {
    const high = preview(10);
    expect(high.depletedMonth).toBeNull();
    expect(high.shortfall).toBe(0);
    expect(high.finalPortfolioValue).toBeCloseTo(high.advantageVsCash, 0);
    expect(preview(4).advantageVsCash).toBeLessThan(0);
  });
});

describe('estimateVehicleResidualValue', () => {
  const input = {
    price: 20_000,
    vehicleAgeYears: 0,
    annualKm: 15_000,
    months: 48,
  };

  it('veća kilometraža smanjuje vrednost, a pad je ograničen', () => {
    const normal = estimateVehicleResidualValue(input);
    const high = estimateVehicleResidualValue({ ...input, annualKm: 30_000 });
    const extreme = estimateVehicleResidualValue({
      ...input,
      annualKm: 100_000,
    });
    expect(high).toBeLessThan(normal);
    expect(extreme).toBeCloseTo(normal * 0.75, 5);
  });

  it('vrednost nikad nije veća od cene', () => {
    expect(
      estimateVehicleResidualValue({ ...input, annualKm: 0, months: 1 }),
    ).toBeLessThanOrEqual(20_000);
  });
});

describe('breakEvenAnnualReturnPct', () => {
  it('vraća null kada se na početku ništa ne sačuva', () => {
    expect(
      breakEvenAnnualReturnPct({
        savedUpfront: 0,
        extraMonthlyCost: 100,
        extraFinalCost: 0,
        months: 12,
      }),
    ).toBeNull();
  });
});
