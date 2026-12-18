import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUniqueToCategoryName1784216064580 implements MigrationInterface {
    name = 'AddUniqueToCategoryName1784216064580'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "market_depreciation" ADD CONSTRAINT "UQ_318e5cf2d82aa5905e49f2d5358" UNIQUE ("category_name")`);
        await queryRunner.query(`ALTER TABLE "credit_snapshots" ALTER COLUMN "is_active_engagement" SET DEFAULT 'false'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "credit_snapshots" ALTER COLUMN "is_active_engagement" SET DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "market_depreciation" DROP CONSTRAINT "UQ_318e5cf2d82aa5905e49f2d5358"`);
    }

}
