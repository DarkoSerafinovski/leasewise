import { MigrationInterface, QueryRunner } from 'typeorm';

/** Upiti kupaca bankama i lizing kućama, uz saglasnost za svaki upit. */
export class AddInquiries1798900000000 implements MigrationInterface {
  name = 'AddInquiries1798900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "inquiries" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "provider_id" uuid NOT NULL, "product_id" uuid, "asset_id" uuid, "vehicle_name" character varying(200) NOT NULL, "product_type" character varying(32) NOT NULL, "shared_data" jsonb, "consent_text" text NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "withdrawn_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_inquiries" PRIMARY KEY ("id"), CONSTRAINT "FK_inquiries_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE, CONSTRAINT "FK_inquiries_provider_id" FOREIGN KEY ("provider_id") REFERENCES "providers"("id"), CONSTRAINT "FK_inquiries_product_id" FOREIGN KEY ("product_id") REFERENCES "financial_products"("id") ON DELETE SET NULL, CONSTRAINT "FK_inquiries_asset_id" FOREIGN KEY ("asset_id") REFERENCES "assets"("id") ON DELETE SET NULL)`,
    );
    for (const column of ['user_id', 'provider_id', 'product_id', 'asset_id']) {
      await queryRunner.query(
        `CREATE INDEX IF NOT EXISTS "IDX_inquiries_${column}" ON "inquiries" ("${column}")`,
      );
    }
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS "UQ_inquiries_open" ON "inquiries" ("user_id", "product_id", "asset_id") WHERE "withdrawn_at" IS NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "inquiries"`);
  }
}
