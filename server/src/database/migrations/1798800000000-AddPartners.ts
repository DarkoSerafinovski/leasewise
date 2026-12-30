import { MigrationInterface, QueryRunner } from 'typeorm';

/** Nalozi partnera (vezani za jednu kuću) i istorija izmena ponuda. */
export class AddPartners1798800000000 implements MigrationInterface {
  name = 'AddPartners1798800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "users_role_enum" ADD VALUE IF NOT EXISTS 'partner'`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "provider_id" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "FK_users_provider_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_users_provider_id" FOREIGN KEY ("provider_id") REFERENCES "providers"("id")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_users_provider_id" ON "users" ("provider_id")`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "product_changes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "product_id" uuid NOT NULL, "author_id" uuid, "author_role" character varying(16) NOT NULL, "action" character varying(16) NOT NULL, "changes" jsonb NOT NULL DEFAULT '[]', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_product_changes" PRIMARY KEY ("id"), CONSTRAINT "FK_product_changes_product_id" FOREIGN KEY ("product_id") REFERENCES "financial_products"("id") ON DELETE CASCADE, CONSTRAINT "FK_product_changes_author_id" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE SET NULL)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_product_changes_product_id" ON "product_changes" ("product_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_product_changes_author_id" ON "product_changes" ("author_id")`,
    );
  }

  /** Vrednost `partner` ostaje u tipu, jer je Postgres ne može ukloniti. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "product_changes"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_provider_id"`);
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN IF EXISTS "provider_id"`,
    );
  }
}
