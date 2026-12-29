import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Jedinstven naziv kategorije tržišne amortizacije (market_depreciation.category_name).
 *
 * Korak 3A: idempotentno. Baze napravljene preko `synchronize: true` već imaju
 * ovo ograničenje, pa se ono dodaje samo ako ne postoji. `name` je nepromenjen,
 * da baze koje su migraciju već izvršile ne pokušaju ponovo.
 */
export class AddUniqueToCategoryName1784216064580 implements MigrationInterface {
  name = 'AddUniqueToCategoryName1784216064580';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'UQ_318e5cf2d82aa5905e49f2d5358') THEN
          ALTER TABLE "market_depreciation" ADD CONSTRAINT "UQ_318e5cf2d82aa5905e49f2d5358" UNIQUE ("category_name");
        END IF;
      END $$;
    `);
    await queryRunner.query(
      `ALTER TABLE "credit_snapshots" ALTER COLUMN "is_active_engagement" SET DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "market_depreciation" DROP CONSTRAINT IF EXISTS "UQ_318e5cf2d82aa5905e49f2d5358"`,
    );
  }
}
