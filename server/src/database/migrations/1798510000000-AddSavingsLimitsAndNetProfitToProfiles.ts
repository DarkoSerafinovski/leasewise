import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Ušteđevina, odobreni limiti (kartice i dozvoljeni minus) i neto dobit firme.
 * NULL kod ušteđevine i neto dobiti znači da korisnik podatak nije uneo.
 */
export class AddSavingsLimitsAndNetProfitToProfiles1798510000000 implements MigrationInterface {
  name = 'AddSavingsLimitsAndNetProfitToProfiles1798510000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "individual_profile" ADD COLUMN IF NOT EXISTS "savings" numeric(15,2)`,
    );
    await queryRunner.query(
      `ALTER TABLE "individual_profile" ADD COLUMN IF NOT EXISTS "credit_limits" numeric(15,2) NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "business_profile" ADD COLUMN IF NOT EXISTS "net_profit" numeric(18,2)`,
    );
    await queryRunner.query(
      `ALTER TABLE "business_profile" ADD COLUMN IF NOT EXISTS "savings" numeric(18,2)`,
    );
    await queryRunner.query(
      `ALTER TABLE "business_profile" ADD COLUMN IF NOT EXISTS "credit_limits" numeric(18,2) NOT NULL DEFAULT '0'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "business_profile" DROP COLUMN IF EXISTS "credit_limits"`,
    );
    await queryRunner.query(
      `ALTER TABLE "business_profile" DROP COLUMN IF EXISTS "savings"`,
    );
    await queryRunner.query(
      `ALTER TABLE "business_profile" DROP COLUMN IF EXISTS "net_profit"`,
    );
    await queryRunner.query(
      `ALTER TABLE "individual_profile" DROP COLUMN IF EXISTS "credit_limits"`,
    );
    await queryRunner.query(
      `ALTER TABLE "individual_profile" DROP COLUMN IF EXISTS "savings"`,
    );
  }
}
