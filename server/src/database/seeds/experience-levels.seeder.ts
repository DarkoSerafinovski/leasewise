import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { ExperienceLevel } from 'src/common/entities/experience-levels.entity';

export default class ExperienceLevelSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(ExperienceLevel);

    const levels = [
      { name: 'Početnik', access_level: 1 },
      { name: 'Napredni početnik', access_level: 2 },
      { name: 'Iskusni', access_level: 3 },
      { name: 'Profesionalac', access_level: 4 },
      { name: 'Ekspert', access_level: 5 },
    ];

    await repository.upsert(levels, ['name']);

    console.log('ExperienceLevelSeeder: Seeded experience levels.');
  }
}
