import { z } from 'zod';
import { emailSchema } from '../common/email.schema.js';

export const createTokenSchema = z.object(
  {
    email: emailSchema,
    // Sem mínimo: o login não precisa repetir as regras do cadastro.
    password: z
      .string({ error: 'Informe sua senha.' })
      .min(1, 'Informe sua senha.')
      .max(128, 'A senha deve ter no máximo 128 caracteres.'),
  },
  { error: 'Envie um corpo JSON.' },
);

export type CreateTokenDto = z.infer<typeof createTokenSchema>;
