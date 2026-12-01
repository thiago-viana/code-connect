import { z } from 'zod';
import { DEFAULT_STORAGE_DIR } from './storage.js';

const secretMessage =
  'JWT_SECRET é obrigatório e precisa de pelo menos 32 caracteres. Veja apps/api/.env.example.';

const databaseMessage =
  'DATABASE_URL é obrigatória, no formato postgres://usuario:senha@host:porta/banco. Veja apps/api/.env.example.';

export const databaseUrlSchema = z.url({
  protocol: /^postgres(ql)?$/,
  error: databaseMessage,
});

// Lista de origens separadas por vírgula, sem caminho nem barra no final.
export function parseOrigins(value: string) {
  return value.split(',').map((origin) => origin.trim());
}

const originsSchema = z
  .string()
  .refine(
    (value) =>
      parseOrigins(value).every(
        (origin) => URL.canParse(origin) && new URL(origin).origin === origin,
      ),
    'CORS_ORIGINS deve listar origens como http://localhost:5173, separadas por vírgula.',
  )
  // Padrão: o `pnpm dev` e o `pnpm preview:web` do front.
  .default('http://localhost:5173,http://localhost:4173');

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().default(3000),
  DATABASE_URL: databaseUrlSchema,
  CORS_ORIGINS: originsSchema,
  // Onde ficam as imagens enviadas.
  STORAGE_DIR: z.string().min(1).default(DEFAULT_STORAGE_DIR),
  // Assina os tokens de acesso (HS256).
  JWT_SECRET: z.string({ error: secretMessage }).min(32, secretMessage),
});

export type Env = z.infer<typeof envSchema>;
