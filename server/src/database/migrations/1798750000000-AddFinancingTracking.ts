import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * „Moje finansiranje“ i obaveštenja, i mesec na koji se odnosi EURIBOR sa ECB-a
 * (`source_period` je NULL kada je stopu uneo administrator).
 */
export class AddFinancingTracking1798750000000 implements MigrationInterface {
  name = 'AddFinancingTracking1798750000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "index_rates" ADD COLUMN IF NOT EXISTS "source_period" character varying(7)`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "financings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "name" character varying(120) NOT NULL, "product_type" character varying(32) NOT NULL, "remaining_debt" numeric(14,2) NOT NULL, "months_left" integer NOT NULL, "annual_rate_pct" numeric(6,3) NOT NULL, "index_rate_id" uuid, "index_value" numeric(6,3), "reference_date" TIMESTAMP WITH TIME ZONE NOT NULL, "email_alerts" boolean NOT NULL DEFAULT true, "last_rate_pct" numeric(6,3) NOT NULL, "refinancing_notified_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_financings" PRIMARY KEY ("id"), CONSTRAINT "FK_financings_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE, CONSTRAINT "FK_financings_index_rate_id" FOREIGN KEY ("index_rate_id") REFERENCES "index_rates"("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_financings_user_id" ON "financings" ("user_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_financings_index_rate_id" ON "financings" ("index_rate_id")`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "notifications" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "financing_id" uuid NOT NULL, "type" character varying(32) NOT NULL, "title" character varying(200) NOT NULL, "body" text NOT NULL, "read_at" TIMESTAMP WITH TIME ZONE, "emailed_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_notifications" PRIMARY KEY ("id"), CONSTRAINT "FK_notifications_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE, CONSTRAINT "FK_notifications_financing_id" FOREIGN KEY ("financing_id") REFERENCES "financings"("id") ON DELETE CASCADE)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_notifications_user_id" ON "notifications" ("user_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_notifications_financing_id" ON "notifications" ("financing_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "notifications"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "financings"`);
    await queryRunner.query(
      `ALTER TABLE "index_rates" DROP COLUMN IF EXISTS "source_period"`,
    );
  }
}
