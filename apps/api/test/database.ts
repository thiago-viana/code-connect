import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';

// Tabela nova entra aqui.
const TABLES = [
  'comments',
  'post_shares',
  'post_likes',
  'posts',
  'images',
  'users',
];

/** Esvazia as tabelas. Só age em bancos de teste. */
export async function clearDatabase(app: INestApplication) {
  const dataSource = app.get(DataSource);
  const [{ name }] = await dataSource.query<{ name: string }[]>(
    'SELECT current_database() AS name',
  );
  if (!name.endsWith('_test')) {
    throw new Error(
      `Os testes apagam dados e o banco "${name}" não termina em _test.`,
    );
  }
  // O `clear()` do TypeORM falha em tabelas referenciadas por outras.
  await dataSource.query(`TRUNCATE TABLE ${TABLES.join(', ')} CASCADE`);
}
