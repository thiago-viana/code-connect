import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePosts1796150489113 implements MigrationInterface {
  name = 'CreatePosts1796150489113';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "images" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "owner_id" uuid NOT NULL, "key" text NOT NULL, "content_type" text NOT NULL, "size" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "images_key_key" UNIQUE ("key"), CONSTRAINT "images_pkey" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "images_owner_id_idx" ON "images"  ("owner_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "posts" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "author_id" uuid NOT NULL, "title" text NOT NULL, "description" text NOT NULL, "code" text, "tags" text array NOT NULL DEFAULT '{}', "image_id" uuid, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "posts_image_id_key" UNIQUE ("image_id"), CONSTRAINT "posts_pkey" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "posts_author_id_idx" ON "posts"  ("author_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "posts_created_at_idx" ON "posts"  ("created_at", "id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "comments" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "post_id" uuid NOT NULL, "author_id" uuid NOT NULL, "parent_id" uuid, "text" text NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "comments_pkey" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "comments_author_id_idx" ON "comments"  ("author_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "comments_parent_id_idx" ON "comments"  ("parent_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "comments_post_id_idx" ON "comments"  ("post_id", "created_at") `,
    );
    await queryRunner.query(
      `CREATE TABLE "post_likes" ("post_id" uuid NOT NULL, "user_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "post_likes_pkey" PRIMARY KEY ("post_id", "user_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "post_likes_user_id_idx" ON "post_likes"  ("user_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "post_shares" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "post_id" uuid NOT NULL, "user_id" uuid, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "post_shares_pkey" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "post_shares_post_id_idx" ON "post_shares"  ("post_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "post_shares_user_id_idx" ON "post_shares"  ("user_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "images" ADD CONSTRAINT "images_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "posts" ADD CONSTRAINT "posts_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "posts" ADD CONSTRAINT "posts_image_id_fkey" FOREIGN KEY ("image_id") REFERENCES "images"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" ADD CONSTRAINT "comments_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" ADD CONSTRAINT "comments_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" ADD CONSTRAINT "comments_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "comments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "post_likes" ADD CONSTRAINT "post_likes_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "post_likes" ADD CONSTRAINT "post_likes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "post_shares" ADD CONSTRAINT "post_shares_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "post_shares" ADD CONSTRAINT "post_shares_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "post_shares" DROP CONSTRAINT "post_shares_user_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "post_shares" DROP CONSTRAINT "post_shares_post_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "post_likes" DROP CONSTRAINT "post_likes_user_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "post_likes" DROP CONSTRAINT "post_likes_post_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" DROP CONSTRAINT "comments_parent_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" DROP CONSTRAINT "comments_author_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" DROP CONSTRAINT "comments_post_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "posts" DROP CONSTRAINT "posts_image_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "posts" DROP CONSTRAINT "posts_author_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "images" DROP CONSTRAINT "images_owner_id_fkey"`,
    );
    await queryRunner.query(`DROP INDEX "public"."post_shares_user_id_idx"`);
    await queryRunner.query(`DROP INDEX "public"."post_shares_post_id_idx"`);
    await queryRunner.query(`DROP TABLE "post_shares"`);
    await queryRunner.query(`DROP INDEX "public"."post_likes_user_id_idx"`);
    await queryRunner.query(`DROP TABLE "post_likes"`);
    await queryRunner.query(`DROP INDEX "public"."comments_post_id_idx"`);
    await queryRunner.query(`DROP INDEX "public"."comments_parent_id_idx"`);
    await queryRunner.query(`DROP INDEX "public"."comments_author_id_idx"`);
    await queryRunner.query(`DROP TABLE "comments"`);
    await queryRunner.query(`DROP INDEX "public"."posts_created_at_idx"`);
    await queryRunner.query(`DROP INDEX "public"."posts_author_id_idx"`);
    await queryRunner.query(`DROP TABLE "posts"`);
    await queryRunner.query(`DROP INDEX "public"."images_owner_id_idx"`);
    await queryRunner.query(`DROP TABLE "images"`);
  }
}
