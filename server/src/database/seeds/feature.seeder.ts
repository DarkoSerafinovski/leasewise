// server/src/database/seeds/feature.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { Feature, FeatureCategory } from 'src/common/entities/features.entity';

export default class FeatureSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(Feature);

    const features = [
      {
        name: 'Automatski menjač',
        category: FeatureCategory.VEHICLE_EQUIPMENT,
      },
      { name: 'Parking senzori', category: FeatureCategory.VEHICLE_EQUIPMENT },
      { name: 'Kožna sedišta', category: FeatureCategory.VEHICLE_EQUIPMENT },
      { name: 'Navigacija', category: FeatureCategory.VEHICLE_EQUIPMENT },
      { name: 'Hibridni pogon', category: FeatureCategory.VEHICLE_EQUIPMENT },

      {
        name: 'Centralno grejanje',
        category: FeatureCategory.PROPERTY_FEATURE,
      },
      { name: 'Terasa', category: FeatureCategory.PROPERTY_FEATURE },
      { name: 'Podrum', category: FeatureCategory.PROPERTY_FEATURE },
      { name: 'Klima uređaj', category: FeatureCategory.PROPERTY_FEATURE },
      { name: 'Video nadzor', category: FeatureCategory.PROPERTY_FEATURE },
    ];

    await repository.upsert(features, ['name']);

    console.log('FeatureSeeder: Seeded system features.');
  }
}
