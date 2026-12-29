import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Kome je vrsta dokumenta namenjena. Poznatim vrstama se jednom dodeljuje po
 * kodu, a ostale važe za sve; posle toga je bira administrator.
 * Idempotentno, kao i ostale migracije posle bazne šeme.
 */
export class AddAudienceToDocumentTypes1798405200000 implements MigrationInterface {
  name = 'AddAudienceToDocumentTypes1798405200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DO $$ BEGIN
        CREATE TYPE "public"."document_types_audience_enum" AS ENUM('all', 'individual', 'business');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    );
    await queryRunner.query(
      `ALTER TABLE "document_types" ADD COLUMN IF NOT EXISTS "audience" "public"."document_types_audience_enum"`,
    );
    await queryRunner.query(
      `UPDATE "document_types" SET "audience" = (CASE
        WHEN "code" IN ('ID_CARD', 'EMPLOYMENT_AGREEMENT') THEN 'individual'
        WHEN "code" IN ('TAX_CERT', 'APR_EXTRACT') THEN 'business'
        ELSE 'all' END)::"public"."document_types_audience_enum"
      WHERE "audience" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "document_types" ALTER COLUMN "audience" SET DEFAULT 'all'`,
    );
    await queryRunner.query(
      `ALTER TABLE "document_types" ALTER COLUMN "audience" SET NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "document_types" DROP COLUMN IF EXISTS "audience"`,
    );
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."document_types_audience_enum"`,
    );
  }
}
