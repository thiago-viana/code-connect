import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Os arquivos compartilham o banco de testes: rodam um de cada vez.
    fileParallelism: false,
    env: {
      CORS_ORIGINS: 'http://localhost:5173',
      STORAGE_DIR: join(tmpdir(), 'code-connect-e2e-storage'),
      // Valor só para testes.
      JWT_SECRET: 'test-only-jwt-secret-of-at-least-32-bytes',
      // Nunca o `DATABASE_URL` de desenvolvimento: os testes apagam os dados.
      DATABASE_URL:
        process.env.TEST_DATABASE_URL ??
        'postgres://code_connect:code_connect@localhost:5433/code_connect_test',
    },
  },
});
