// server/src/database/seeds/asset.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { MarketDepreciation } from '../../common/entities/market-depreciation.entity'; // Importuj entitet
import { faker } from '@faker-js/faker';
import { Asset, AssetType } from 'src/common/entities/asset.entity';
import { BodyType, FuelType } from 'src/common/entities/vehicles.entity';

/** Ulice kakve postoje u većini gradova u Srbiji. */
const STREETS = [
  'Kralja Petra',
  'Vojvode Stepe',
  'Nikole Tesle',
  'Cara Dušana',
  'Kneza Mihaila',
  'Kosovska',
  'Svetog Save',
  'Vuka Karadžića',
];

/** Okvirna cena kvadrata po zoni, u evrima. */
const PRICE_PER_SQM: Record<string, { min: number; max: number }> = {
  Centar: { min: 1900, max: 2300 },
  'Siri centar': { min: 1600, max: 2000 },
  Periferija: { min: 1100, max: 1500 },
};

/** Aktuelni modeli i okvirne cene novih vozila u evrima. */
const VEHICLES = [
  {
    make: 'Dacia',
    model: 'Sandero',
    body: BodyType.HATCHBACK,
    fuel: FuelType.PETROL,
    newPrice: 15000,
  },
  {
    make: 'Škoda',
    model: 'Fabia 1.0 TSI',
    body: BodyType.HATCHBACK,
    fuel: FuelType.PETROL,
    newPrice: 16700,
  },
  {
    make: 'Renault',
    model: 'Clio',
    body: BodyType.HATCHBACK,
    fuel: FuelType.PETROL,
    newPrice: 19500,
  },
  {
    make: 'Citroën',
    model: 'ë-C3',
    body: BodyType.HATCHBACK,
    fuel: FuelType.ELECTRIC,
    newPrice: 23900,
  },
  {
    make: 'Škoda',
    model: 'Octavia 1.5 TSI',
    body: BodyType.SEDAN,
    fuel: FuelType.PETROL,
    newPrice: 26900,
  },
  {
    make: 'Toyota',
    model: 'Corolla Hybrid',
    body: BodyType.SEDAN,
    fuel: FuelType.HYBRID,
    newPrice: 26900,
  },
  {
    make: 'Peugeot',
    model: '3008 Hybrid',
    body: BodyType.SUV,
    fuel: FuelType.HYBRID,
    newPrice: 33690,
  },
  {
    make: 'Hyundai',
    model: 'Tucson Hybrid',
    body: BodyType.SUV,
    fuel: FuelType.HYBRID,
    newPrice: 34900,
  },
  {
    make: 'Volkswagen',
    model: 'Tiguan 1.5 eTSI',
    body: BodyType.SUV,
    fuel: FuelType.PETROL,
    newPrice: 37900,
  },
  {
    make: 'BYD',
    model: 'Seal U DM-i',
    body: BodyType.SUV,
    fuel: FuelType.HYBRID,
    newPrice: 41490,
  },
  {
    make: 'Tesla',
    model: 'Model Y',
    body: BodyType.SUV,
    fuel: FuelType.ELECTRIC,
    newPrice: 47900,
  },
  {
    make: 'BMW',
    model: '320d',
    body: BodyType.SEDAN,
    fuel: FuelType.DIESEL,
    newPrice: 53900,
  },
  {
    make: 'Audi',
    model: 'Q5 TDI',
    body: BodyType.SUV,
    fuel: FuelType.DIESEL,
    newPrice: 64900,
  },
  {
    make: 'Mercedes-Benz',
    model: 'GLE 350 d',
    body: BodyType.SUV,
    fuel: FuelType.DIESEL,
    newPrice: 92900,
  },
  {
    make: 'BMW',
    model: 'X5 xDrive30d',
    body: BodyType.SUV,
    fuel: FuelType.DIESEL,
    newPrice: 92990,
  },
];

/** Cena novog vozila umanjena oko 12% za svaku godinu starosti. */
function vehiclePrice(newPrice: number, productionYear: number): number {
  const age = Math.max(new Date().getFullYear() - productionYear, 0);
  return Math.round((newPrice * Math.pow(0.88, age)) / 100) * 100;
}

export default class AssetSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const assetRepo = dataSource.getRepository(Asset);
    const marketRepo = dataSource.getRepository(MarketDepreciation);

    const marketCategories = await marketRepo.find();

    if (marketCategories.length === 0) {
      console.warn(
        'AssetSeeder: No market categories found. Skipping seeding assets.',
      );
      return;
    }

    for (let i = 0; i < 15; i++) {
      const type = faker.helpers.arrayElement([
        AssetType.VEHICLE,
        AssetType.PROPERTY,
      ]);

      const randomCategory = faker.helpers.arrayElement(marketCategories);

      const car = faker.helpers.arrayElement(VEHICLES);
      const productionYear = faker.number.int({ min: 2023, max: 2026 });
      const sqMeters = faker.number.float({
        min: 25,
        max: 200,
        fractionDigits: 2,
      });
      const zone = faker.helpers.arrayElement(Object.keys(PRICE_PER_SQM));
      const basePrice =
        type === AssetType.VEHICLE
          ? vehiclePrice(car.newPrice, productionYear)
          : Math.round(
              (sqMeters * faker.number.int(PRICE_PER_SQM[zone])) / 1000,
            ) * 1000;

      const asset = assetRepo.create({
        name:
          type === AssetType.VEHICLE
            ? `${car.make} ${car.model}`
            : `Nekretnina - ${faker.helpers.arrayElement(STREETS)}`,
        base_price: basePrice,
        currency: 'EUR',
        asset_type: type,

        marketCategory: randomCategory,

        vehicle:
          type === AssetType.VEHICLE
            ? {
                make: car.make,
                model: car.model,
                production_year: productionYear,
                fuel_type: car.fuel,
                body_type: car.body,
              }
            : undefined,

        property:
          type === AssetType.PROPERTY
            ? {
                sq_meters: sqMeters,
                location_zone: zone,
                estimated_monthly_rent: Math.round(basePrice * 0.004),
                annual_property_tax: Math.round(basePrice * 0.0017),
              }
            : undefined,
      });

      await assetRepo.save(asset);
    }

    console.log(
      'AssetSeeder: Seeded assets with market categories, vehicles, and properties.',
    );
  }
}
