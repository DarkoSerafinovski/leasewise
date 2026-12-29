import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Korak 2A: snimak uvida simulacije (TCO, poreski štit, podobnost) u
 * simulation_results kao jsonb. Starije simulacije imaju NULL.
 * Idempotentno (IF [NOT] EXISTS), jer app radi sa `synchronize: true`.
 */
export class AddSimulationInsightsToSimulationResults1798061542337 implements MigrationInterface {
  name = 'AddSimulationInsightsToSimulationResults1798061542337';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" ADD COLUMN IF NOT EXISTS "tco" jsonb`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulation_results" ADD COLUMN IF NOT EXISTS "taxShield" jsonb`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulation_results" ADD COLUMN IF NOT EXISTS "suitability" jsonb`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" DROP COLUMN IF EXISTS "suitability"`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulation_results" DROP COLUMN IF EXISTS "taxShield"`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulation_results" DROP COLUMN IF EXISTS "tco"`,
    );
  }
}
