import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIndexes1765284000000 implements MigrationInterface {
  name = 'AddIndexes1765284000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_promotion_codes_status" ON "promotion_codes" ("status")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_promotion_codes_created_by" ON "promotion_codes" ("createdBy")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_promotion_codes_code" ON "promotion_codes" ("code")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_promotion_codes_valid_from" ON "promotion_codes" ("validFrom")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_promotion_codes_valid_until" ON "promotion_codes" ("validUntil")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_promotion_codes_created_at" ON "promotion_codes" ("createdAt")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_users_email" ON "users" ("email")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_email"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_promotion_codes_created_at"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_promotion_codes_valid_until"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_promotion_codes_valid_from"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_promotion_codes_code"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_promotion_codes_created_by"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_promotion_codes_status"`);
  }
}

