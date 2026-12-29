import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Porez i provizija na ulaganja i stanje po mesecima uz sačuvanu simulaciju.
 * NULL znači da je simulacija računata pre uvođenja poreza i provizije.
 */
export class AddInvestmentCostsToSimulationResults1798480000000 implements MigrationInterface {
  name = 'AddInvestmentCostsToSimulationResults1798480000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" ADD COLUMN IF NOT EXISTS "investmentCosts" jsonb`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulation_results" ADD COLUMN IF NOT EXISTS "investmentTimeline" jsonb`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" DROP COLUMN IF EXISTS "investmentTimeline"`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulation_results" DROP COLUMN IF EXISTS "investmentCosts"`,
    );
  }
}
