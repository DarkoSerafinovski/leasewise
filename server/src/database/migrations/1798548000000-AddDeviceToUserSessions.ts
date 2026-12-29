import { MigrationInterface, QueryRunner } from 'typeorm';

/** Naziv uređaja za spisak prijava na profilu. */
export class AddDeviceToUserSessions1798548000000 implements MigrationInterface {
  name = 'AddDeviceToUserSessions1798548000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_sessions" ADD COLUMN IF NOT EXISTS "device" character varying(40)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_sessions" DROP COLUMN IF EXISTS "device"`,
    );
  }
}
