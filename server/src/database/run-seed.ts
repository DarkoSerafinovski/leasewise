import { AppDataSource } from '../data-source';
import { runSeeders } from 'typeorm-extension';
import MainSeeder from './seeds/main.seeder';

(async () => {
  try {
    await AppDataSource.initialize();
    // Šema više ne nastaje preko synchronize (Korak 3A), pa seed prvo primenjuje migracije.
    await AppDataSource.runMigrations();
    await runSeeders(AppDataSource, {
      seeds: [MainSeeder],
    });
    await AppDataSource.destroy();
    console.log('Seeding complete.');
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
})().catch((err) => {
  console.error('Unhandled rejection:', err);
  process.exit(1);
});
