import { z } from 'zod';

export const emailSchema = z
  .string({ error: 'Informe seu email.' })
  .trim()
  .toLowerCase()
  .min(1, { error: 'Informe seu email.', abort: true })
  .check(z.email({ error: 'Informe um email válido.' }));
