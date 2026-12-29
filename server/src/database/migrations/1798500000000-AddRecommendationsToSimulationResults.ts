import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Preporuke uz sačuvanu simulaciju (potreban prinos, učešće, rok), računate u
 * trenutku čuvanja. NULL: simulacija je sačuvana pre uvođenja preporuka.
 */
export class AddRecommendationsToSimulationResults1798500000000 implements MigrationInterface {
  name = 'AddRecommendationsToSimulationResults1798500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" ADD COLUMN IF NOT EXISTS "recommendations" jsonb`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" DROP COLUMN IF EXISTS "recommendations"`,
    );
  }
}
