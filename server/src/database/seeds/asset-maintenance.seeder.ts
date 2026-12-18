import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { MaintenanceType } from '../../common/entities/maintenance-type.entity';
import { AssetMaintenance } from '../../common/entities/asset-maintenance.entity';
import { faker } from '@faker-js/faker';
import { Asset, AssetType } from 'src/common/entities/asset.entity';

export default class AssetMaintenanceSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const assetRepo = dataSource.getRepository(Asset);
    const typeRepo = dataSource.getRepository(MaintenanceType);
    const maintenanceRepo = dataSource.getRepository(AssetMaintenance);

    const assets = await assetRepo.find();
    const types = await typeRepo.find();

    for (const asset of assets) {
      const isVehicle = asset.asset_type === AssetType.VEHICLE;
      const relevantTypes = types.filter((t) =>
        isVehicle
          ? ['Mali servis', 'Veliki servis', 'Redovno održavanje'].includes(
              t.name,
            )
          : ['Renoviranje', 'Čišćenje/Sanacija', 'Redovno održavanje'].includes(
              t.name,
            ),
      );

      const selectedTypes = faker.helpers.arrayElements(relevantTypes, {
        min: 1,
        max: 2,
      });

      for (const type of selectedTypes) {
        const maintenance = maintenanceRepo.create({
          asset_id: asset.id,
          maintenance_type_id: type.id,
          frequency_months: faker.helpers.arrayElement([6, 12, 24]),
          estimated_cost: faker.number.float({
            min: 100,
            max: 2500,
            fractionDigits: 2,
          }),
        });

        await maintenanceRepo.save(maintenance);
      }
    }

    console.log('AssetMaintenanceSeeder: Seeded maintenance plans.');
  }
}
