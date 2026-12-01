import { QueryFailedError, type Repository } from 'typeorm';
import type { PostLike } from './post-like.entity.js';
import type { PostShare } from './post-share.entity.js';
import type { Post } from './post.entity.js';
import { PostsRepository, searchCondition } from './posts.repository.js';

function queryError(code: string, constraint: string) {
  const driverError = Object.assign(new Error('falha'), { code, constraint });
  return new QueryFailedError('INSERT', [], driverError);
}

const newPost = {
  authorId: 'autor',
  title: 'a',
  description: 'b',
  code: null,
  tags: [],
  imageId: 'imagem',
};

// Sem banco: as consultas são exercitadas pelos e2e.
describe('PostsRepository', () => {
  const posts = {
    create: vi.fn((data: object) => data),
    save: vi.fn(),
    query: vi.fn(),
    existsBy: vi.fn(),
  };
  const likes = { create: vi.fn((data: object) => data), insert: vi.fn() };
  let repository: PostsRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    repository = new PostsRepository(
      posts as unknown as Repository<Post>,
      likes as unknown as Repository<PostLike>,
      {} as Repository<PostShare>,
    );
  });

  it('manda os termos da busca como parâmetros, fora do SQL', async () => {
    posts.query.mockResolvedValueOnce([]).mockResolvedValueOnce([{ total: 0 }]);
    const term = "'; DROP TABLE posts; --";

    await repository.findPage(
      { q: [term, 'b'], sort: '-likes', page: 3, limit: 5 },
      null,
    );

    const [[sql, parameters], [countSql, countParameters]] =
      posts.query.mock.calls;
    expect(sql).not.toContain('DROP TABLE');
    expect(parameters).toEqual([null, 5, 10, term, 'b']);
    expect(countSql).not.toContain('DROP TABLE');
    expect(countParameters).toEqual([term, 'b']);
  });

  it('não filtra sem termos', () => {
    expect(searchCondition([], 1)).toBe('');
    expect(searchCondition(['a', 'b'], 4)).toContain('$5');
  });

  it('não consulta o banco com um id inválido', async () => {
    await expect(repository.findView('1', null)).resolves.toBeNull();
    await expect(repository.exists('1')).resolves.toBe(false);
    expect(posts.query).not.toHaveBeenCalled();
    expect(posts.existsBy).not.toHaveBeenCalled();
  });

  it('devolve null quando a imagem já está em outro post', async () => {
    posts.save.mockRejectedValue(queryError('23505', 'posts_image_id_key'));

    await expect(repository.create(newPost)).resolves.toBeNull();
  });

  it('devolve null na segunda curtida', async () => {
    likes.insert.mockRejectedValue(queryError('23505', 'post_likes_pkey'));

    await expect(repository.like('post', 'user')).resolves.toBeNull();
  });

  it('repassa os outros erros do banco', async () => {
    const error = queryError('23503', 'post_likes_post_id_fkey');
    likes.insert.mockRejectedValue(error);

    await expect(repository.like('post', 'user')).rejects.toBe(error);
  });
});
