import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Karoserija vozila. Postojećim vozilima se jednom dodeljuje po nazivu modela,
 * a nepoznat model dobija hečbek; posle toga je bira administrator.
 * Idempotentno, kao i ostale migracije posle bazne šeme.
 */
const SUV_MODELS =
  '^(X[1-7]|Q[2-8]|GL[ABCES]|Model Y|Seal U|Tiguan|Tucson|[2-5]008)( |$)';
const SEDAN_MODELS = '^([357][0-9]{2}[a-z]*|Octavia|Corolla)( |$)';
const COUPE_MODELS = '^TTS?( |$)';

export class AddBodyTypeToVehicles1798390800000 implements MigrationInterface {
  name = 'AddBodyTypeToVehicles1798390800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DO $$ BEGIN
        CREATE TYPE "public"."vehicles_body_type_enum" AS ENUM('hatchback', 'sedan', 'wagon', 'suv', 'coupe', 'minivan', 'pickup', 'van');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    );
    await queryRunner.query(
      `ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "body_type" "public"."vehicles_body_type_enum"`,
    );
    await queryRunner.query(
      `UPDATE "vehicles" SET "body_type" = (CASE
        WHEN "model" ~* $1 THEN 'suv'
        WHEN "model" ~* $2 THEN 'sedan'
        WHEN "model" ~* $3 THEN 'coupe'
        ELSE 'hatchback' END)::"public"."vehicles_body_type_enum"
      WHERE "body_type" IS NULL`,
      [SUV_MODELS, SEDAN_MODELS, COUPE_MODELS],
    );
    await queryRunner.query(
      `ALTER TABLE "vehicles" ALTER COLUMN "body_type" SET NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "vehicles" DROP COLUMN IF EXISTS "body_type"`,
    );
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."vehicles_body_type_enum"`,
    );
  }
}
