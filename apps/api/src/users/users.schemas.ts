import { z } from 'zod';
import { emailSchema } from '../common/email.schema.js';

export const createUserSchema = z.object(
  {
    name: z
      .string({ error: 'Informe seu nome.' })
      .trim()
      .min(1, 'Informe seu nome.'),
    email: emailSchema,
    password: z
      .string({ error: 'Informe sua senha.' })
      .min(1, { error: 'Informe sua senha.', abort: true })
      .min(8, 'A senha deve ter pelo menos 8 caracteres.')
      .max(128, 'A senha deve ter no máximo 128 caracteres.'),
  },
  { error: 'Envie um corpo JSON.' },
);

export type CreateUserDto = z.infer<typeof createUserSchema>;
