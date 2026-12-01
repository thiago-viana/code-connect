// Ponto de entrada do `pnpm db:seed`, executado em `apps/api` sobre o build.
import { existsSync } from 'node:fs';
import { LocalDisk } from '@nestjs/storage';
import { DataSource } from 'typeorm';
import { databaseUrlSchema } from '../config/env.js';
import { DEFAULT_STORAGE_DIR } from '../config/storage.js';
import { databaseOptions } from './database.options.js';
import { entities } from './entities.js';
import { posts, SEED_PASSWORD, users } from './seed-data.js';
import { seed } from './seed.js';

// Variáveis já definidas no ambiente têm prioridade sobre o `.env`.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}
// Os usuários do seed têm uma senha conhecida.
if (process.env.NODE_ENV === 'production') {
  throw new Error('O seed não roda em produção.');
}

const dataSource = new DataSource({
  ...databaseOptions(databaseUrlSchema.parse(process.env.DATABASE_URL)),
  entities,
});
await dataSource.initialize();
try {
  await dataSource.runMigrations();
  await seed(
    dataSource,
    new LocalDisk({ root: process.env.STORAGE_DIR || DEFAULT_STORAGE_DIR }),
  );
  console.log(
    `Seed concluído: ${users.length} usuários e ${posts.length} posts.`,
  );
  console.log(`Entre com ${users[0].email} e a senha ${SEED_PASSWORD}.`);
} finally {
  await dataSource.destroy();
}
