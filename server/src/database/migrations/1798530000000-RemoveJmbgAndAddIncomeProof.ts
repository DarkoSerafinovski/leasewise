import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * JMBG se više ne prikuplja, jer ga nijedan obračun ne koristi; postojeći
 * brojevi se brišu i `down` ih ne vraća. Dokument koji dokazuje prihod pamti
 * iznos sa profila za koji ga je administrator odobrio.
 */
export class RemoveJmbgAndAddIncomeProof1798530000000 implements MigrationInterface {
  name = 'RemoveJmbgAndAddIncomeProof1798530000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "individual_profile" DROP COLUMN IF EXISTS "jmbg"`,
    );
    await queryRunner.query(
      `ALTER TABLE "document_types" ADD COLUMN IF NOT EXISTS "proves_income" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_documents" ADD COLUMN IF NOT EXISTS "verified_income" numeric(18,2)`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_documents" ADD COLUMN IF NOT EXISTS "verified_at" TIMESTAMP`,
    );
    await queryRunner.query(
      `INSERT INTO "document_types" ("name", "code", "is_mandatory", "audience", "proves_income")
       VALUES ('Potvrda o prihodima', 'INCOME_CERT', false, 'individual', true),
              ('Bilans uspeha', 'INCOME_STATEMENT', false, 'business', true)
       ON CONFLICT DO NOTHING`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM "document_types" t WHERE t."code" IN ('INCOME_CERT', 'INCOME_STATEMENT')
       AND NOT EXISTS (SELECT 1 FROM "user_documents" d WHERE d."doc_type_id" = t."id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_documents" DROP COLUMN IF EXISTS "verified_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_documents" DROP COLUMN IF EXISTS "verified_income"`,
    );
    await queryRunner.query(
      `ALTER TABLE "document_types" DROP COLUMN IF EXISTS "proves_income"`,
    );
    await queryRunner.query(
      `ALTER TABLE "individual_profile" ADD COLUMN IF NOT EXISTS "jmbg" character varying UNIQUE`,
    );
  }
}
