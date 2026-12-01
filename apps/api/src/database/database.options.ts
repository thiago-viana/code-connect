import type { DataSourceOptions } from 'typeorm';
import { CreateUsers1796135159332 } from './migrations/1796135159332-CreateUsers.js';
import { CreatePosts1796150489113 } from './migrations/1796150489113-CreatePosts.js';
import { AddPostsSearch1796150502930 } from './migrations/1796150502930-AddPostsSearch.js';

// Opções comuns à aplicação e à CLI de migrations.
export function databaseOptions(url: string) {
  return {
    type: 'postgres',
    url,
    // Usa o `gen_random_uuid()`, nativo do Postgres, sem instalar extensões.
    uuidExtension: 'pgcrypto',
    installExtensions: false,
    // O esquema muda somente por migrations.
    synchronize: false,
    // Listadas por classe, e não por glob, para valer no build e no Vitest.
    migrations: [
      CreateUsers1796135159332,
      CreatePosts1796150489113,
      AddPostsSearch1796150502930,
    ],
  } satisfies DataSourceOptions;
}
