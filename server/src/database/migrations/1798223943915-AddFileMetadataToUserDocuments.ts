import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Korak 3B: metapodaci pravog uploada dokumenata (originalno ime, MIME tip,
 * veličina). Kolone su nullable: stari redovi imaju samo `file_url`.
 * Idempotentno (IF [NOT] EXISTS), kao i ostale migracije posle bazne šeme.
 */
export class AddFileMetadataToUserDocuments1798223943915 implements MigrationInterface {
  name = 'AddFileMetadataToUserDocuments1798223943915';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_documents" ADD COLUMN IF NOT EXISTS "original_name" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_documents" ADD COLUMN IF NOT EXISTS "mime_type" character varying(100)`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_documents" ADD COLUMN IF NOT EXISTS "size_bytes" integer`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_documents" DROP COLUMN IF EXISTS "size_bytes"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_documents" DROP COLUMN IF EXISTS "mime_type"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_documents" DROP COLUMN IF EXISTS "original_name"`,
    );
  }
}
