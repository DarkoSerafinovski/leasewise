// server/src/database/seeds/asset-feature.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { faker } from '@faker-js/faker';
import { Asset, AssetType } from 'src/common/entities/asset.entity';
import { Feature, FeatureCategory } from 'src/common/entities/features.entity';
import { AssetFeature } from 'src/common/entities/asset-feature-entity';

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
          price_impact: faker.number.float({
            min: 100,
            max: 2000,
            fractionDigits: 2,
          }),
        });

        await assetFeatureRepo.save(assetFeature);
      }
    }

    console.log('AssetFeatureSeeder: Seeded asset features.');
  }
}
