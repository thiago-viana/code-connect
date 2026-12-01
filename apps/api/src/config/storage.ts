import { resolve } from 'node:path';

// Padrão: `apps/api/storage`, tanto no código-fonte quanto no build.
export const DEFAULT_STORAGE_DIR = resolve(
  import.meta.dirname,
  '../../storage',
);
