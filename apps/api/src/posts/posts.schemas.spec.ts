import { createPostSchema, listPostsSchema } from './posts.schemas.js';

const valid = { title: ' Título ', description: 'Texto' };

describe('createPostSchema', () => {
  it('apara os textos e preenche os opcionais', () => {
    expect(createPostSchema.parse(valid)).toEqual({
      title: 'Título',
      description: 'Texto',
      code: null,
      tags: [],
      imageId: null,
    });
  });

  it('preserva a indentação do código e ignora código em branco', () => {
    expect(createPostSchema.parse({ ...valid, code: '  a\n' }).code).toBe(
      '  a\n',
    );
    expect(createPostSchema.parse({ ...valid, code: '  \n' }).code).toBeNull();
  });

  it.each([
    ['muitas tags', { tags: ['1', '2', '3', '4', '5', '6'] }],
    ['tags repetidas', { tags: ['React', 'react'] }],
    ['byte nulo', { title: 'a\0b' }],
    ['imagem sem formato de uuid', { imageId: 'foto' }],
  ])('recusa %s', (_, data) => {
    expect(createPostSchema.safeParse({ ...valid, ...data }).success).toBe(
      false,
    );
  });
});

describe('listPostsSchema', () => {
  it('sempre entrega uma lista de termos, sem os vazios', () => {
    expect(listPostsSchema.parse({}).q).toEqual([]);
    expect(listPostsSchema.parse({ q: ' react ' }).q).toEqual(['react']);
    expect(listPostsSchema.parse({ q: ['a', ' ', 'b'] }).q).toEqual(['a', 'b']);
  });

  it('limita a quantidade de termos', () => {
    const q = Array.from({ length: 11 }, (_, index) => `t${index}`);

    expect(listPostsSchema.safeParse({ q }).success).toBe(false);
  });
});
