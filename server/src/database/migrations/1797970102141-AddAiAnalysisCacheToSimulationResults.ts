import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Korak 1B: keš AI analize po simulaciji (simulation_results).
 * Idempotentno (IF [NOT] EXISTS), jer app trenutno radi sa `synchronize: true`,
 * pa kolone mogu već postojati kada se migracije uključe.
 */
export class AddAiAnalysisCacheToSimulationResults1797970102141 implements MigrationInterface {
  name = 'AddAiAnalysisCacheToSimulationResults1797970102141';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" ADD COLUMN IF NOT EXISTS "aiAnalysis" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulation_results" ADD COLUMN IF NOT EXISTS "aiAnalysisGeneratedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulation_results" ADD COLUMN IF NOT EXISTS "aiAnalysisModel" character varying(100)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" DROP COLUMN IF EXISTS "aiAnalysisModel"`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulation_results" DROP COLUMN IF EXISTS "aiAnalysisGeneratedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulation_results" DROP COLUMN IF EXISTS "aiAnalysis"`,
    );
  }
}
