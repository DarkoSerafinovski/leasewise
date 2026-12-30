import { MigrationInterface, QueryRunner } from 'typeorm';

/** Mesečni broj AI objašnjenja po korisniku. */
export class AddAiUsage1799300000000 implements MigrationInterface {
  name = 'AddAiUsage1799300000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "ai_usage" ("user_id" uuid NOT NULL, "month" date NOT NULL, "count" integer NOT NULL, CONSTRAINT "PK_ai_usage" PRIMARY KEY ("user_id", "month"), CONSTRAINT "FK_ai_usage_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "ai_usage"`);
  }
}
