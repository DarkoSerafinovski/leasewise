import { MigrationInterface, QueryRunner } from 'typeorm';

/** Javne strane kuća i auto-salona, i uloga `salon`. */
export class AddPartnerPages1799100000000 implements MigrationInterface {
  name = 'AddPartnerPages1799100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "users_role_enum" ADD VALUE IF NOT EXISTS 'salon'`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "partner_pages" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "slug" character varying(80) NOT NULL, "provider_id" uuid, "salon_name" character varying(100), "offered_provider_ids" uuid array NOT NULL DEFAULT '{}', "logo_key" character varying(120), "color" character varying(7) NOT NULL DEFAULT '#1d3fbf', "headline" character varying(80), "intro" character varying(400), "phone" character varying(25), "email" character varying(255), "address" character varying(160), "website" character varying(255), "is_published" boolean NOT NULL DEFAULT false, CONSTRAINT "CHK_partner_pages_owner" CHECK (("provider_id" IS NULL) <> ("salon_name" IS NULL)), CONSTRAINT "PK_partner_pages" PRIMARY KEY ("id"), CONSTRAINT "FK_partner_pages_provider_id" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE CASCADE)`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS "UQ_partner_pages_slug" ON "partner_pages" ("slug")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS "UQ_partner_pages_provider_id" ON "partner_pages" ("provider_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "salon_page_id" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "FK_users_salon_page_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_users_salon_page_id" FOREIGN KEY ("salon_page_id") REFERENCES "partner_pages"("id")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_users_salon_page_id" ON "users" ("salon_page_id")`,
    );
  }

  /** Vrednost `salon` ostaje u tipu, jer je Postgres ne može ukloniti. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_salon_page_id"`);
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN IF EXISTS "salon_page_id"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "partner_pages"`);
  }
}
