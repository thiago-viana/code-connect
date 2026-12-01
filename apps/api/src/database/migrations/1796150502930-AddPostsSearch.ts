import type { MigrationInterface, QueryRunner } from 'typeorm';

// Busca full text dos posts. O stemmer em português não casa, sozinho, "botao"
// com "botões": sem acento ou no plural, os radicais saem diferentes. Por isso
// documento e consulta passam antes pelo `search_normalize`, que tira os
// acentos e leva os plurais ao singular: "ões" e "ães" viram "ão", e "ais",
// "eis" e "uis" viram "al", "el" e "ul" (visuais, acessíveis, azuis).
export class AddPostsSearch1796150502930 implements MigrationInterface {
  name = 'AddPostsSearch1796150502930';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Extensão confiável: o dono do banco a instala sem ser superusuário.
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS unaccent');
    // A coluna gerada só aceita funções IMMUTABLE. O `unaccent` não é, e a
    // forma com o dicionário explícito pode ser declarada assim com segurança.
    await queryRunner.query(`
      CREATE FUNCTION search_normalize(value text) RETURNS text
      LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
      AS $$
        SELECT regexp_replace(
          regexp_replace(
            lower(public.unaccent('public.unaccent'::regdictionary, value)),
            '(oes|aes)\\M', 'ao', 'g'
          ),
          '([a-z]{2,}[aeu])is\\M', '\\1l', 'g'
        )
      $$
    `);
    // Pesos: título (A), tags (B), descrição (C) e código (D). No código, os
    // símbolos viram espaços: o parser leria `itens.reduce` como uma palavra só.
    await queryRunner.query(`
      CREATE FUNCTION posts_search_vector(
        title text, description text, tags text[], code text
      ) RETURNS tsvector
      LANGUAGE sql IMMUTABLE PARALLEL SAFE
      AS $$
        SELECT
          setweight(to_tsvector('portuguese'::regconfig, search_normalize(title)), 'A') ||
          setweight(to_tsvector('portuguese'::regconfig, search_normalize(array_to_string(tags, ' '))), 'B') ||
          setweight(to_tsvector('portuguese'::regconfig, search_normalize(description)), 'C') ||
          setweight(to_tsvector('portuguese'::regconfig, search_normalize(
            regexp_replace(coalesce(code, ''), '[^[:alnum:]]+', ' ', 'g')
          )), 'D')
      $$
    `);
    await queryRunner.query(`
      ALTER TABLE "posts" ADD "search_vector" tsvector
      GENERATED ALWAYS AS (posts_search_vector(title, description, tags, code)) STORED
    `);
    await queryRunner.query(
      'CREATE INDEX "posts_search_vector_idx" ON "posts" USING GIN ("search_vector")',
    );
    // O TypeORM guarda aqui a expressão das colunas geradas, para o
    // `db:generate` não tentar recriá-las.
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "typeorm_metadata" (
        "type" character varying NOT NULL,
        "database" character varying,
        "schema" character varying,
        "table" character varying,
        "name" character varying,
        "value" text
      )
    `);
    await queryRunner.query(`
      INSERT INTO "typeorm_metadata"("database", "schema", "table", "type", "name", "value")
      VALUES (current_database(), 'public', 'posts', 'GENERATED_COLUMN', 'search_vector',
        'posts_search_vector(title, description, tags, code)')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "typeorm_metadata"
      WHERE "type" = 'GENERATED_COLUMN' AND "table" = 'posts' AND "name" = 'search_vector'
        AND "database" = current_database()
    `);
    await queryRunner.query('DROP INDEX "posts_search_vector_idx"');
    await queryRunner.query('ALTER TABLE "posts" DROP COLUMN "search_vector"');
    await queryRunner.query(
      'DROP FUNCTION posts_search_vector(text, text, text[], text)',
    );
    await queryRunner.query('DROP FUNCTION search_normalize(text)');
    await queryRunner.query('DROP EXTENSION IF EXISTS unaccent');
  }
}
