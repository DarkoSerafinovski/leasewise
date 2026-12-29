import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Poređenje keša, kredita i lizinga uz sačuvanu simulaciju, sa ponudama iz tog
 * trenutka. NULL: simulacija je sačuvana pre uvođenja poređenja.
 */
export class AddComparisonToSimulationResults1798490000000 implements MigrationInterface {
  name = 'AddComparisonToSimulationResults1798490000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" ADD COLUMN IF NOT EXISTS "comparison" jsonb`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" DROP COLUMN IF EXISTS "comparison"`,
    );
  }
}
