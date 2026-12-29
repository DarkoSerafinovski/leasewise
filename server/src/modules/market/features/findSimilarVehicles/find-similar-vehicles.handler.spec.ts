import type { Repository } from 'typeorm';
import type { Asset } from 'src/common/entities/asset.entity';
import { BodyType, FuelType } from 'src/common/entities/vehicles.entity';
import { FindSimilarVehiclesHandler } from './find-similar-vehicles.handler';

const thisYear = new Date().getFullYear();

const car = (
  id: string,
  base_price: number,
  options: { fuel?: FuelType; age?: number; extras?: number } = {},
) => ({
  id,
  base_price: base_price.toFixed(2),
  currency: 'EUR',
  assetFeatures: options.extras ? [{ price_impact: options.extras }] : [],
  maintenances: [{ cost: 999 }],
  vehicle: {
    asset_id: id,
    make: 'Marka',
    model: id,
    production_year: thisYear - (options.age ?? 0),
    fuel_type: options.fuel ?? FuelType.PETROL,
    body_type: BodyType.SEDAN,
  },
});

const find = async (cars: unknown[], price = 20_000) => {
  const repo = { find: jest.fn().mockResolvedValue(cars) };
  return new FindSimilarVehiclesHandler(
    repo as unknown as Repository<Asset>,
  ).execute({ price, vehicleAgeYears: 0, fuelType: FuelType.PETROL });
};

const ids = (vehicles: Array<{ id: string }>) => vehicles.map(({ id }) => id);

describe('FindSimilarVehiclesHandler', () => {
  it('vraća najviše tri vozila, od najsličnijeg po ceni', async () => {
    const result = await find([
      car('d', 25_000),
      car('b', 21_000),
      car('a', 20_100),
      car('c', 18_000),
    ]);
    expect(ids(result)).toEqual(['a', 'b', 'c']);
  });

  it('poredi cenu sa opremom i izbacuje razliku veću od 30%', async () => {
    const result = await find([
      car('sa-opremom', 18_000, { extras: 2_000 }),
      car('preskupo', 25_000, { extras: 1_500 }),
      car('prejeftino', 13_000),
    ]);
    expect(ids(result)).toEqual(['sa-opremom']);
    expect(result[0].total_price).toBe(20_000);
  });

  it('isto gorivo i slična starost imaju prednost pri sličnoj ceni', async () => {
    const result = await find([
      car('dizel', 20_000, { fuel: FuelType.DIESEL }),
      car('staro', 20_000, { age: 5 }),
      car('isto', 21_000),
    ]);
    expect(ids(result)).toEqual(['isto', 'staro', 'dizel']);
  });

  it('javno vraća samo polja kartice', async () => {
    const [result] = await find([car('a', 20_000)]);
    expect(Object.keys(result).sort()).toEqual([
      'currency',
      'id',
      'total_price',
      'vehicle',
    ]);
  });
});
