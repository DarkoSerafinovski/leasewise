import { MigrationInterface, QueryRunner } from 'typeorm';

/** Prijava preko Google-a: veza sa Google nalogom i nalozi bez lozinke. */
export class AddGoogleLogin1798556000000 implements MigrationInterface {
  name = 'AddGoogleLogin1798556000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "google_id" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS "IDX_users_google_id" ON "users" ("google_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "password_hash" DROP NOT NULL`,
    );
  }

  /** Pada ako postoje nalozi bez lozinke: njima se prvo mora postaviti. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "password_hash" SET NOT NULL`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_google_id"`);
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN IF EXISTS "google_id"`,
    );
  }
}
