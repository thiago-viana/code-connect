import { z } from 'zod';
import { paginationShape } from '../common/pagination.js';
import { textSchema } from '../common/text.schema.js';

export const MAX_TAGS = 5;
export const MAX_SEARCH_TERMS = 10;

const tagSchema = textSchema({
  max: 30,
  required: 'As tags não podem ser vazias.',
  tooLong: 'Cada tag deve ter no máximo 30 caracteres.',
});

export const createPostSchema = z.object(
  {
    title: textSchema({
      max: 120,
      required: 'Informe o nome do projeto.',
      tooLong: 'O nome deve ter no máximo 120 caracteres.',
    }),
    description: textSchema({
      max: 2000,
      required: 'Informe a descrição.',
      tooLong: 'A descrição deve ter no máximo 2000 caracteres.',
    }),
    // Opcional. Sem `trim`, para não mexer na indentação.
    code: z
      .string({ error: 'O código deve ser um texto.' })
      .max(10_000, 'O código deve ter no máximo 10000 caracteres.')
      .refine((value) => !value.includes('\0'), 'Remova caracteres inválidos.')
      .nullish()
      .transform((value) => (value?.trim() ? value : null)),
    tags: z
      .array(tagSchema, { error: 'Envie as tags em uma lista.' })
      .max(MAX_TAGS, `Use no máximo ${MAX_TAGS} tags.`)
      .refine(
        (tags) =>
          new Set(tags.map((tag) => tag.toLowerCase())).size === tags.length,
        'Não repita tags.',
      )
      .default([]),
    imageId: z
      .guid({ error: 'Imagem inválida.' })
      .nullish()
      .transform((value) => value ?? null),
  },
  { error: 'Envie um corpo JSON.' },
);

export type CreatePostDto = z.infer<typeof createPostSchema>;

const searchTermSchema = z
  .string({ error: 'Busca inválida.' })
  .max(100, 'Cada busca deve ter no máximo 100 caracteres.')
  .refine((value) => !value.includes('\0'), 'Busca inválida.');

export const listPostsSchema = z.object({
  ...paginationShape,
  // `?q=react` ou `?q=react&q=botão`: todos os termos precisam casar.
  q: z.preprocess(
    (value) =>
      [value ?? []]
        .flat()
        .map((term) => (typeof term === 'string' ? term.trim() : term))
        .filter((term) => term !== ''),
    z
      .array(searchTermSchema)
      .max(MAX_SEARCH_TERMS, `Use no máximo ${MAX_SEARCH_TERMS} buscas.`),
  ),
  sort: z
    .enum(['-createdAt', '-likes'], { error: 'Ordenação inválida.' })
    .default('-createdAt'),
});

export type ListPostsDto = z.infer<typeof listPostsSchema>;
