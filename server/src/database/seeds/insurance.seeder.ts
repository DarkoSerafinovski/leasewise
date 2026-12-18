import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import {
  Insurance,
  InsuranceType,
} from '../../common/entities/insurance.entity';
import { faker } from '@faker-js/faker';
import { Asset, AssetType } from 'src/common/entities/asset.entity';

export default class InsuranceSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const assetRepo = dataSource.getRepository(Asset);
    const insuranceRepo = dataSource.getRepository(Insurance);

    const assets = await assetRepo.find();

    for (const asset of assets) {
      const allowedTypes =
        asset.asset_type === AssetType.VEHICLE
          ? [InsuranceType.KASKO, InsuranceType.OBAVEZNO]
          : [InsuranceType.OBJEKAT];

      const selectedTypes = faker.helpers.arrayElements(allowedTypes, {
        min: 1,
        max: allowedTypes.length,
      });

      for (const type of selectedTypes) {
        const insurance = insuranceRepo.create({
          asset_id: asset.id,
          insurance_type: type,
          annual_premium: faker.number.float({
            min: 150,
            max: 1200,
            fractionDigits: 2,
          }),
        });

        await insuranceRepo.save(insurance);
      }
    }

    console.log('InsuranceSeeder: Seeded insurances for all assets.');
  }
}
