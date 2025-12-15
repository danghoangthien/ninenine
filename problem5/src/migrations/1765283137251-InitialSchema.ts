import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1765283137251 implements MigrationInterface {
    name = 'InitialSchema1765283137251'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying NOT NULL, "password" character varying NOT NULL, "name" character varying NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."promotion_codes_discounttype_enum" AS ENUM('PERCENTAGE', 'FIXED_AMOUNT')`);
        await queryRunner.query(`CREATE TYPE "public"."promotion_codes_status_enum" AS ENUM('ACTIVE', 'INACTIVE', 'EXPIRED')`);
        await queryRunner.query(`CREATE TABLE "promotion_codes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "code" character varying NOT NULL, "description" character varying NOT NULL, "discountType" "public"."promotion_codes_discounttype_enum" NOT NULL DEFAULT 'PERCENTAGE', "discountValue" numeric(10,2) NOT NULL, "status" "public"."promotion_codes_status_enum" NOT NULL DEFAULT 'ACTIVE', "maxUses" integer, "currentUses" integer NOT NULL DEFAULT '0', "validFrom" TIMESTAMP, "validUntil" TIMESTAMP, "createdBy" uuid NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_e347f99a41eb7eae3e64ace70d8" UNIQUE ("code"), CONSTRAINT "PK_b6f3dec18649d320e859b0dc09b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "promotion_codes" ADD CONSTRAINT "FK_251a9a980bdbbdca429dd9cd5e9" FOREIGN KEY ("createdBy") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "promotion_codes" DROP CONSTRAINT "FK_251a9a980bdbbdca429dd9cd5e9"`);
        await queryRunner.query(`DROP TABLE "promotion_codes"`);
        await queryRunner.query(`DROP TYPE "public"."promotion_codes_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."promotion_codes_discounttype_enum"`);
        await queryRunner.query(`DROP TABLE "users"`);
    }

}
