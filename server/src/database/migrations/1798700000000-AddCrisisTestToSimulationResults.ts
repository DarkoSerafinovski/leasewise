import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Plan u krizama 2008. i 2020. i uz pad berze sa rastom kamate.
 * NULL: simulacija sačuvana pre uvođenja obračuna.
 */
export class AddCrisisTestToSimulationResults1798700000000 implements MigrationInterface {
  name = 'AddCrisisTestToSimulationResults1798700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" ADD COLUMN IF NOT EXISTS "crisisTest" jsonb`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" DROP COLUMN IF EXISTS "crisisTest"`,
    );
  }
}
