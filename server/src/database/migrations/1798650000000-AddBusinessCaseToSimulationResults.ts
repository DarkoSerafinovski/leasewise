import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Ulaganje u sopstveni posao i vozilo koje zarađuje, sa unetim podacima firme.
 * NULL: fizičko lice, ili simulacija sačuvana pre uvođenja obračuna.
 */
export class AddBusinessCaseToSimulationResults1798650000000 implements MigrationInterface {
  name = 'AddBusinessCaseToSimulationResults1798650000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" ADD COLUMN IF NOT EXISTS "businessCase" jsonb`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" DROP COLUMN IF EXISTS "businessCase"`,
    );
  }
}
