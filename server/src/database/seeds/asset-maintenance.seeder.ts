import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { MaintenanceType } from '../../common/entities/maintenance-type.entity';
import { AssetMaintenance } from '../../common/entities/asset-maintenance.entity';
import { faker } from '@faker-js/faker';
import { Asset, AssetType } from 'src/common/entities/asset.entity';

/** Okvirna cena (u evrima) i učestalost po vrsti održavanja. */
const MAINTENANCE_PLANS: Record<
  string,
  { min: number; max: number; months: number }
> = {
  'Mali servis': { min: 120, max: 200, months: 12 },
  'Veliki servis': { min: 400, max: 700, months: 60 },
  'Redovno održavanje': { min: 100, max: 300, months: 12 },
  'Čišćenje/Sanacija': { min: 120, max: 300, months: 12 },
  Renoviranje: { min: 1500, max: 6000, months: 60 },
};
const DEFAULT_PLAN = { min: 100, max: 300, months: 12 };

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
        const plan = MAINTENANCE_PLANS[type.name] ?? DEFAULT_PLAN;
        const maintenance = maintenanceRepo.create({
          asset_id: asset.id,
          maintenance_type_id: type.id,
          frequency_months: plan.months,
          estimated_cost: faker.number.int({
            min: plan.min,
            max: plan.max,
          }),
        });

        await maintenanceRepo.save(maintenance);
      }
    }

    console.log('AssetMaintenanceSeeder: Seeded maintenance plans.');
  }
}
