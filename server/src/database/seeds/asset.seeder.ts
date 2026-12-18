// server/src/database/seeds/asset.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { MarketDepreciation } from '../../common/entities/market-depreciation.entity'; // Importuj entitet
import { faker } from '@faker-js/faker';
import { Asset, AssetType } from 'src/common/entities/asset.entity';
import { FuelType } from 'src/common/entities/vehicles.entity';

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

      const asset = assetRepo.create({
        name:
          type === AssetType.VEHICLE
            ? `${faker.vehicle.manufacturer()} ${faker.vehicle.model()}`
            : `Nekretnina - ${faker.location.street()}`,
        base_price: faker.number.float({
          min: 15000,
          max: 400000,
          fractionDigits: 2,
        }),
        currency: 'EUR',
        asset_type: type,

        marketCategory: randomCategory,

        vehicle:
          type === AssetType.VEHICLE
            ? {
                make: faker.vehicle.manufacturer(),
                model: faker.vehicle.model(),
                production_year: faker.number.int({ min: 2015, max: 2026 }),
                fuel_type: faker.helpers.enumValue(FuelType),
              }
            : undefined,

        property:
          type === AssetType.PROPERTY
            ? {
                sq_meters: faker.number.float({
                  min: 25,
                  max: 250,
                  fractionDigits: 2,
                }),
                location_zone: faker.helpers.arrayElement([
                  'Centar',
                  'Siri centar',
                  'Periferija',
                ]),
                estimated_monthly_rent: faker.number.float({
                  min: 200,
                  max: 2000,
                  fractionDigits: 2,
                }),
                annual_property_tax: faker.number.float({
                  min: 50,
                  max: 500,
                  fractionDigits: 2,
                }),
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
