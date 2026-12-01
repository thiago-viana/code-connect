import { existsSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { databaseUrlSchema } from '../config/env.js';
import { databaseOptions } from './database.options.js';
import { entities } from './entities.js';

// Usado só pela CLI do TypeORM, executada em `apps/api` sobre o build.
// Variáveis já definidas no ambiente têm prioridade sobre o `.env`.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default new DataSource({
  ...databaseOptions(databaseUrlSchema.parse(process.env.DATABASE_URL)),
  entities,
});
