import { buildVehicleDebt } from './vehicle-debt';

const timeline = (...points: [value: number | null, debt: number][]) =>
  points.map(([vehicleValue, remainingDebt], month) => ({
    month,
    vehicleValue,
    remainingDebt,
  }));

describe('buildVehicleDebt', () => {
  it('nalazi mesec od kog prodaja pokriva dug i najveći manjak', () => {
    const result = buildVehicleDebt(
      timeline(
        [20_000, 20_000],
        [17_000, 18_000],
        [15_500, 16_000],
        [14_500, 14_000],
        [13_500, 7_000],
        [12_500, 0],
      ),
      false,
    );
    expect(result).toEqual({
      coveredFromMonth: 3,
      cautiousCoveredFromMonth: 4,
      saleDiscountPct: 10,
      largestGap: { month: 1, amount: 1_000 },
    });
  });

  it('veliko učešće pokriva dug od početka', () => {
    expect(
      buildVehicleDebt(timeline([20_000, 10_000], [18_000, 0]), false),
    ).toMatchObject({
      coveredFromMonth: 0,
      cautiousCoveredFromMonth: 0,
      largestGap: null,
    });
  });

  it('kada se manjak vrati, računa se tek poslednji', () => {
    expect(
      buildVehicleDebt(
        timeline([20_000, 15_000], [12_000, 13_000], [11_000, 0]),
        false,
      )?.coveredFromMonth,
    ).toBe(2);
  });

  it('nema ga kod zakupa, bez stanja i bez vrednosti vozila', () => {
    const known = timeline([20_000, 0], [18_000, 0]);
    expect(buildVehicleDebt(known, true)).toBeNull();
    expect(buildVehicleDebt(null, false)).toBeNull();
    expect(buildVehicleDebt(timeline([null, 9_000]), false)).toBeNull();
    // Starije simulacije nemaju polje.
    expect(
      buildVehicleDebt([{ month: 0 } as (typeof known)[number]], false),
    ).toBeNull();
  });
});
