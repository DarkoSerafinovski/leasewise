import { MigrationInterface, QueryRunner } from 'typeorm';

/** Dnevni zbirovi za statistiku, bez podataka o kupcima. */
export class AddDailyCounts1799200000000 implements MigrationInterface {
  name = 'AddDailyCounts1799200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "daily_counts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "day" date NOT NULL, "event" character varying(16) NOT NULL, "page_id" uuid, "product_id" uuid, "count" integer NOT NULL DEFAULT 1, CONSTRAINT "CHK_daily_counts_target" CHECK (("page_id" IS NULL) <> ("product_id" IS NULL)), CONSTRAINT "PK_daily_counts" PRIMARY KEY ("id"), CONSTRAINT "FK_daily_counts_page_id" FOREIGN KEY ("page_id") REFERENCES "partner_pages"("id") ON DELETE CASCADE, CONSTRAINT "FK_daily_counts_product_id" FOREIGN KEY ("product_id") REFERENCES "financial_products"("id") ON DELETE CASCADE)`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS "UQ_daily_counts_page" ON "daily_counts" ("page_id", "event", "day")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS "UQ_daily_counts_product" ON "daily_counts" ("product_id", "event", "day")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "daily_counts"`);
  }
}
