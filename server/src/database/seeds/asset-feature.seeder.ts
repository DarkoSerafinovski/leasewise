// server/src/database/seeds/asset-feature.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { faker } from '@faker-js/faker';
import { Asset, AssetType } from 'src/common/entities/asset.entity';
import { Feature, FeatureCategory } from 'src/common/entities/features.entity';
import { AssetFeature } from 'src/common/entities/asset-feature-entity';

/** Okvirna cena opreme u evrima, po nazivu iz FeatureSeeder-a. */
const FEATURE_PRICES: Record<string, { min: number; max: number }> = {
  'Automatski menjač': { min: 700, max: 1500 },
  'Parking senzori': { min: 150, max: 350 },
  'Kožna sedišta': { min: 400, max: 900 },
  Navigacija: { min: 200, max: 500 },
  'Hibridni pogon': { min: 1200, max: 2500 },
  'Centralno grejanje': { min: 2000, max: 3000 },
  Terasa: { min: 2000, max: 4000 },
  Podrum: { min: 1500, max: 2500 },
  'Klima uređaj': { min: 400, max: 800 },
  'Video nadzor': { min: 300, max: 600 },
};
const DEFAULT_FEATURE_PRICE = { min: 200, max: 800 };

export default class AssetFeatureSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const assetRepo = dataSource.getRepository(Asset);
    const featureRepo = dataSource.getRepository(Feature);
    const assetFeatureRepo = dataSource.getRepository(AssetFeature);

    const assets = await assetRepo.find();
    const features = await featureRepo.find();

    for (const asset of assets) {
      const relevantFeatures = features.filter(
        (f) =>
          (asset.asset_type === AssetType.VEHICLE &&
            f.category === FeatureCategory.VEHICLE_EQUIPMENT) ||
          (asset.asset_type === AssetType.PROPERTY &&
            f.category === FeatureCategory.PROPERTY_FEATURE),
      );

      const randomFeatures = faker.helpers.arrayElements(relevantFeatures, {
        min: 1,
        max: 3,
      });

      for (const feature of randomFeatures) {
        const assetFeature = assetFeatureRepo.create({
          asset_id: asset.id,
          feature_id: feature.id,
          price_impact: faker.number.int(
            FEATURE_PRICES[feature.name] ?? DEFAULT_FEATURE_PRICE,
          ),
        });

        await assetFeatureRepo.save(assetFeature);
      }
    }

    console.log('AssetFeatureSeeder: Seeded asset features.');
  }
}
