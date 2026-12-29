import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import {
  Insurance,
  InsuranceType,
} from '../../common/entities/insurance.entity';
import { faker } from '@faker-js/faker';
import { Asset, AssetType } from 'src/common/entities/asset.entity';

/** Godišnja premija u evrima: kasko i objekat zavise od cene imovine. */
function annualPremium(type: InsuranceType, basePrice: number): number {
  if (type === InsuranceType.KASKO) return Math.round(basePrice * 0.035);
  if (type === InsuranceType.OBJEKAT) return Math.round(basePrice * 0.00075);
  return faker.number.int({ min: 140, max: 320 });
}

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
          annual_premium: annualPremium(type, Number(asset.base_price)),
        });

        await insuranceRepo.save(insurance);
      }
    }

    console.log('InsuranceSeeder: Seeded insurances for all assets.');
  }
}
