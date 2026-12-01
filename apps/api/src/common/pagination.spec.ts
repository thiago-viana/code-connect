import { paginationSchema, toPage } from './pagination.js';

describe('paginação', () => {
  it('usa os padrões e converte a query string', () => {
    expect(paginationSchema.parse({})).toEqual({ page: 1, limit: 12 });
    expect(paginationSchema.parse({ page: '2', limit: '50' })).toEqual({
      page: 2,
      limit: 50,
    });
  });

  it.each([{ page: '0' }, { limit: '51' }, { page: '1.5' }, { page: 'a' }])(
    'recusa %o',
    (query) => {
      expect(paginationSchema.safeParse(query).success).toBe(false);
    },
  );

  it('monta os links preservando os filtros', () => {
    const { _links } = toPage(
      '/v1/posts',
      { q: ['a b', 'c'], sort: undefined },
      { page: 2, limit: 5 },
      11,
    );

    expect(_links).toEqual({
      self: { href: '/v1/posts?q=a+b&q=c&page=2&limit=5' },
      prev: { href: '/v1/posts?q=a+b&q=c&page=1&limit=5' },
      next: { href: '/v1/posts?q=a+b&q=c&page=3&limit=5' },
    });
  });

  it('não oferece próxima página na última', () => {
    const { _links } = toPage('/v1/tags', {}, { page: 1, limit: 5 }, 5);

    expect(_links.next).toBeUndefined();
  });
});
