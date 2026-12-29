import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Linkovi za novu lozinku i potvrdu emaila. Postojeći nalozi ostaju bez potvrde,
 * jer im email niko nije proverio; to ih ne ograničava.
 */
export class AddAccountTokens1798540000000 implements MigrationInterface {
  name = 'AddAccountTokens1798540000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "account_tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "purpose" character varying(32) NOT NULL, "token_hash" character varying(64) NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_account_tokens_token_hash" UNIQUE ("token_hash"), CONSTRAINT "PK_account_tokens" PRIMARY KEY ("id"), CONSTRAINT "FK_account_tokens_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_account_tokens_user_id" ON "account_tokens" ("user_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email_confirmed_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "password_changed_at" TIMESTAMP WITH TIME ZONE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN IF EXISTS "password_changed_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN IF EXISTS "email_confirmed_at"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "account_tokens"`);
  }
}
