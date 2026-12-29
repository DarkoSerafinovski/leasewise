import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Uklanja kreditne procene i kategorije skora: ocena je bila samo drugačije
 * zapisan DTI, a sačuvane procene su menjale stvarnu zaduženost korisnika.
 * `down` vraća praznu strukturu, bez podataka.
 */
export class DropCreditScore1798398000000 implements MigrationInterface {
  name = 'DropCreditScore1798398000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "credit_snapshots"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "credit_score_categories"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "credit_score_categories" ("id" SERIAL NOT NULL, "grade" character varying NOT NULL, "min_score_threshold" numeric(5,2) NOT NULL, "max_score_threshold" numeric(5,2) NOT NULL, "description" character varying NOT NULL, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_977bbbcd36ff8b64eaa5e922f41" UNIQUE ("grade"), CONSTRAINT "PK_4fbabba8188f173fe23fbab0527" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "credit_snapshots" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "product_id" uuid NOT NULL, "score_category_id" integer NOT NULL, "net_income_at_time" numeric(12,2) NOT NULL, "total_debt_at_time" numeric(12,2) NOT NULL, "dti_ratio_at_time" numeric(5,2) NOT NULL, "max_approved_monthly_installment" numeric(12,2) NOT NULL, "is_eligible" boolean NOT NULL, "is_active_engagement" boolean NOT NULL DEFAULT 'false', "rejection_reason" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_4fce831640830b29c4acaf6aaa0" PRIMARY KEY ("id"), CONSTRAINT "FK_08e9992625301cd80fdf07605d5" FOREIGN KEY ("user_id") REFERENCES "users"("id"), CONSTRAINT "FK_8fc72254d3c078adf9bc7e6baec" FOREIGN KEY ("product_id") REFERENCES "financial_products"("id"), CONSTRAINT "FK_6e2be12c8c2329400fbd54045c6" FOREIGN KEY ("score_category_id") REFERENCES "credit_score_categories"("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_credit_snapshots_score_category_id" ON "credit_snapshots" ("score_category_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_credit_snapshots_product_id" ON "credit_snapshots" ("product_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_credit_snapshots_user_id_active" ON "credit_snapshots" ("user_id", "is_active_engagement")`,
    );
  }
}
