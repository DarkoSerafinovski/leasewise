import { MigrationInterface, QueryRunner } from 'typeorm';

/** Stanje upita kod kuće i obaveštenja o upitima. */
export class AddInquiryStatus1799000000000 implements MigrationInterface {
  name = 'AddInquiryStatus1799000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "status" character varying(16) NOT NULL DEFAULT 'new'`,
    );
    await queryRunner.query(
      `ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "status_changed_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS "UQ_inquiries_open"`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS "UQ_inquiries_open" ON "inquiries" ("user_id", "product_id", "asset_id") WHERE "withdrawn_at" IS NULL AND "status" NOT IN ('won', 'rejected')`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" ALTER COLUMN "financing_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" ADD COLUMN IF NOT EXISTS "inquiry_id" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" DROP CONSTRAINT IF EXISTS "FK_notifications_inquiry_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" ADD CONSTRAINT "FK_notifications_inquiry_id" FOREIGN KEY ("inquiry_id") REFERENCES "inquiries"("id") ON DELETE CASCADE`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_notifications_inquiry_id" ON "notifications" ("inquiry_id")`,
    );
  }

  /** Stari indeks se ne vraća ako isti kupac ima i zatvoren i otvoren upit. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM "notifications" WHERE "financing_id" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" DROP COLUMN IF EXISTS "inquiry_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" ALTER COLUMN "financing_id" SET NOT NULL`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS "UQ_inquiries_open"`);
    await queryRunner.query(
      `ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "status_changed_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "status"`,
    );
  }
}
