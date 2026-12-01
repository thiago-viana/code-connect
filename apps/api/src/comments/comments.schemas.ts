import { z } from 'zod';
import { paginationShape } from '../common/pagination.js';
import { textSchema } from '../common/text.schema.js';

export const createCommentSchema = z.object(
  {
    text: textSchema({
      max: 1000,
      required: 'Escreva seu comentário.',
      tooLong: 'O comentário deve ter no máximo 1000 caracteres.',
    }),
    parentId: z
      .guid({ error: 'Comentário inválido.' })
      .nullish()
      .transform((value) => value ?? null),
  },
  { error: 'Envie um corpo JSON.' },
);

export type CreateCommentDto = z.infer<typeof createCommentSchema>;

export const listCommentsSchema = z.object({
  ...paginationShape,
  /** Sem ele, vêm os comentários de primeiro nível. */
  parentId: z.guid({ error: 'Comentário inválido.' }).optional(),
});

export type ListCommentsDto = z.infer<typeof listCommentsSchema>;
