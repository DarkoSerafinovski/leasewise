import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Jedinstven naziv opreme (features.name).
 *
 * Korak 3A: ova migracija se ranije zvala isto kao prethodna
 * (`AddUniqueToCategoryName`), iako dodaje ograničenje na `features`, i
 * ponavljala je izmenu podrazumevane vrednosti `credit_snapshots`. Fajl i klasa
 * su preimenovani, ali je `name` (ključ u tabeli "migrations") ostao isti, da se
 * istorija ne izgubi. Izmena podrazumevane vrednosti ostaje samo u prethodnoj
 * migraciji. Idempotentno, kao i prethodna.
 */
export class AddUniqueToFeatureName1784216202102 implements MigrationInterface {
  name = 'AddUniqueToCategoryName1784216202102';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'UQ_bcc3a344ae156a9fba128e1cb4d') THEN
          ALTER TABLE "features" ADD CONSTRAINT "UQ_bcc3a344ae156a9fba128e1cb4d" UNIQUE ("name");
        END IF;
      END $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "features" DROP CONSTRAINT IF EXISTS "UQ_bcc3a344ae156a9fba128e1cb4d"`,
    );
  }
}
