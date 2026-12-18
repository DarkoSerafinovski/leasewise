import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUniqueToCategoryName1784216202102 implements MigrationInterface {
    name = 'AddUniqueToCategoryName1784216202102'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "features" ADD CONSTRAINT "UQ_bcc3a344ae156a9fba128e1cb4d" UNIQUE ("name")`);
        await queryRunner.query(`ALTER TABLE "credit_snapshots" ALTER COLUMN "is_active_engagement" SET DEFAULT 'false'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "credit_snapshots" ALTER COLUMN "is_active_engagement" SET DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "features" DROP CONSTRAINT "UQ_bcc3a344ae156a9fba128e1cb4d"`);
    }

}
