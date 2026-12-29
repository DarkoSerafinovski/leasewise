import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Korak 2B: Monte Carlo i stres testovi self-fundinga u simulation_results
 * (jsonb, NULL kada analiza nije zatražena). Idempotentno, jer app radi sa
 * `synchronize: true`.
 */
export class AddRiskAnalysisToSimulationResults1798148012519 implements MigrationInterface {
  name = 'AddRiskAnalysisToSimulationResults1798148012519';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" ADD COLUMN IF NOT EXISTS "riskAnalysis" jsonb`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" DROP COLUMN IF EXISTS "riskAnalysis"`,
    );
  }
}
