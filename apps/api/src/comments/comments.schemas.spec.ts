import { createCommentSchema, listCommentsSchema } from './comments.schemas.js';

describe('esquemas de comentários', () => {
  it('apara o texto e assume um comentário de primeiro nível', () => {
    expect(createCommentSchema.parse({ text: ' oi ' })).toEqual({
      text: 'oi',
      parentId: null,
    });
  });

  it.each(['  ', 'a'.repeat(1001)])('recusa o texto inválido', (text) => {
    expect(createCommentSchema.safeParse({ text }).success).toBe(false);
  });

  it('recusa um parentId sem formato de uuid', () => {
    expect(listCommentsSchema.safeParse({ parentId: '1' }).success).toBe(false);
  });
});
