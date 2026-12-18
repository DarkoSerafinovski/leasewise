import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { MaintenanceType } from '../../common/entities/maintenance-type.entity';

export default class MaintenanceTypeSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(MaintenanceType);

    const types = [
      { name: 'Mali servis', description: 'Zamena ulja i filtera' },
      {
        name: 'Veliki servis',
        description: 'Zamena zupčastog kaiša, vodene pumpe',
      },
      { name: 'Redovno održavanje', description: 'Opšti pregled' },
      { name: 'Hitan popravak', description: 'Popravka iznenadnih kvarova' },
      {
        name: 'Renoviranje',
        description: 'Unutrašnje ili spoljašnje radove na objektu',
      },
      {
        name: 'Čišćenje/Sanacija',
        description: 'Dubinsko čišćenje ili manja sanacija',
      },
    ];

    await repository.upsert(types, ['name']);

    console.log('MaintenanceTypeSeeder: Seeded maintenance types.');
  }
}
