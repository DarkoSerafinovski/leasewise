import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Odgovori koje simulacija poredi sa planom: kada novac može zatrebati i da li
 * korisnik može sam da plaća ratu. NULL: upitnik je popunjen pre ovih kolona.
 */
export class AddQuizAnswersToInvestmentProfiles1798520000000 implements MigrationInterface {
  name = 'AddQuizAnswersToInvestmentProfiles1798520000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "investment_profiles" ADD COLUMN IF NOT EXISTS "horizon" smallint`,
    );
    await queryRunner.query(
      `ALTER TABLE "investment_profiles" ADD COLUMN IF NOT EXISTS "loss_capacity" smallint`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "investment_profiles" DROP COLUMN IF EXISTS "loss_capacity"`,
    );
    await queryRunner.query(
      `ALTER TABLE "investment_profiles" DROP COLUMN IF EXISTS "horizon"`,
    );
  }
}
