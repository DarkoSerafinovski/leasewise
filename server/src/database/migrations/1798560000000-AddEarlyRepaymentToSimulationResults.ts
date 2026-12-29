import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Prevremena otplata i refinansiranje, sa uslovima ponude iz trenutka čuvanja.
 * NULL: zakup, ili simulacija sačuvana pre uvođenja obračuna.
 */
export class AddEarlyRepaymentToSimulationResults1798560000000 implements MigrationInterface {
  name = 'AddEarlyRepaymentToSimulationResults1798560000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" ADD COLUMN IF NOT EXISTS "earlyRepayment" jsonb`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulation_results" DROP COLUMN IF EXISTS "earlyRepayment"`,
    );
  }
}
