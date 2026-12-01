import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  isConstraintViolation,
  UNIQUE_VIOLATION,
} from '../common/database-error.js';
import { isUuid } from '../common/uuid.js';
import { PostLike, POST_LIKE_PRIMARY_KEY } from './post-like.entity.js';
import { PostShare } from './post-share.entity.js';
import { Post, POST_IMAGE_UNIQUE_CONSTRAINT } from './post.entity.js';
import type { ListPostsDto } from './posts.schemas.js';

/** Um post com o autor e as contagens, como a API o mostra. */
export type PostView = Pick<
  Post,
  | 'id'
  | 'title'
  | 'description'
  | 'code'
  | 'tags'
  | 'imageId'
  | 'createdAt'
  | 'authorId'
> & {
  authorName: string;
  likesCount: number;
  sharesCount: number;
  commentsCount: number;
  likedByMe: boolean;
};

export type TagView = { name: string; postsCount: number };

type NewPost = Pick<
  Post,
  'authorId' | 'title' | 'description' | 'code' | 'tags' | 'imageId'
>;

const LIKES_COUNT =
  '(SELECT count(*)::int FROM post_likes l WHERE l.post_id = p.id)';

// `$1` é sempre o id de quem está vendo, ou `null` para visitantes. As
// contagens saem na mesma consulta, sem uma consulta por post.
const SELECT_POSTS = `
  SELECT p.id, p.title, p.description, p.code, p.tags,
    p.image_id AS "imageId", p.created_at AS "createdAt",
    p.author_id AS "authorId", u.name AS "authorName",
    ${LIKES_COUNT} AS "likesCount",
    (SELECT count(*)::int FROM post_shares s WHERE s.post_id = p.id)
      AS "sharesCount",
    (SELECT count(*)::int FROM comments c WHERE c.post_id = p.id)
      AS "commentsCount",
    EXISTS (
      SELECT 1 FROM post_likes l WHERE l.post_id = p.id AND l.user_id = $1::uuid
    ) AS "likedByMe"
  FROM posts p
  JOIN users u ON u.id = p.author_id
`;

// Lista fixa: o valor da query string nunca entra no SQL.
const ORDER_BY: Record<ListPostsDto['sort'], string> = {
  '-createdAt': 'p.created_at DESC, p.id DESC',
  '-likes': `${LIKES_COUNT} DESC, p.created_at DESC, p.id DESC`,
};

/** Condição da busca: um `&&` entre os termos, sempre como parâmetros. */
export function searchCondition(terms: string[], firstParameter: number) {
  if (terms.length === 0) return '';
  const query = terms
    .map(
      (_, index) =>
        `websearch_to_tsquery('portuguese', search_normalize($${firstParameter + index}))`,
    )
    .join(' && ');
  return `WHERE p.search_vector @@ (${query})`;
}

@Injectable()
export class PostsRepository {
  constructor(
    @InjectRepository(Post) private readonly posts: Repository<Post>,
    @InjectRepository(PostLike) private readonly likes: Repository<PostLike>,
    @InjectRepository(PostShare) private readonly shares: Repository<PostShare>,
  ) {}

  async findPage(
    { q, sort, page, limit }: ListPostsDto,
    viewerId: string | null,
  ): Promise<{ items: PostView[]; total: number }> {
    const items: PostView[] = await this.posts.query(
      `${SELECT_POSTS}
       ${searchCondition(q, 4)}
       ORDER BY ${ORDER_BY[sort]}
       LIMIT $2 OFFSET $3`,
      [viewerId, limit, (page - 1) * limit, ...q],
    );
    const [{ total }]: { total: number }[] = await this.posts.query(
      `SELECT count(*)::int AS total FROM posts p ${searchCondition(q, 1)}`,
      q,
    );
    return { items, total };
  }

  async findView(
    id: string,
    viewerId: string | null,
  ): Promise<PostView | null> {
    if (!isUuid(id)) return null;
    const [post]: PostView[] = await this.posts.query(
      `${SELECT_POSTS} WHERE p.id = $2`,
      [viewerId, id],
    );
    return post ?? null;
  }

  async exists(id: string): Promise<boolean> {
    return isUuid(id) && this.posts.existsBy({ id });
  }

  /** O id do post criado, ou `null` quando a imagem já está em outro post. */
  async create(data: NewPost): Promise<string | null> {
    try {
      const post = await this.posts.save(this.posts.create(data));
      return post.id;
    } catch (error) {
      if (
        isConstraintViolation(
          error,
          UNIQUE_VIOLATION,
          POST_IMAGE_UNIQUE_CONSTRAINT,
        )
      ) {
        return null;
      }
      throw error;
    }
  }

  /** `null` quando o usuário já curtiu o post. */
  async like(postId: string, userId: string): Promise<PostLike | null> {
    const like = this.likes.create({ postId, userId });
    // `insert`, e não `save`: com a chave já existente, o `save` faria um
    // update em vez de falhar.
    try {
      const { generatedMaps } = await this.likes.insert(like);
      return Object.assign(like, generatedMaps[0]);
    } catch (error) {
      if (
        isConstraintViolation(error, UNIQUE_VIOLATION, POST_LIKE_PRIMARY_KEY)
      ) {
        return null;
      }
      throw error;
    }
  }

  findLike(postId: string, userId: string): Promise<PostLike | null> {
    return this.likes.findOneBy({ postId, userId });
  }

  async unlike(postId: string, userId: string): Promise<void> {
    await this.likes.delete({ postId, userId });
  }

  countLikes(postId: string): Promise<number> {
    return this.likes.countBy({ postId });
  }

  share(postId: string, userId: string | null): Promise<PostShare> {
    return this.shares.save(this.shares.create({ postId, userId }));
  }

  countShares(postId: string): Promise<number> {
    return this.shares.countBy({ postId });
  }

  /** As tags em uso, das mais para as menos frequentes. */
  async findTags(
    page: number,
    limit: number,
  ): Promise<{ items: TagView[]; total: number }> {
    const items: TagView[] = await this.posts.query(
      `SELECT min(tag) AS name, count(DISTINCT p.id)::int AS "postsCount"
       FROM posts p, unnest(p.tags) AS tag
       GROUP BY lower(tag)
       ORDER BY "postsCount" DESC, lower(tag)
       LIMIT $1 OFFSET $2`,
      [limit, (page - 1) * limit],
    );
    const [{ total }]: { total: number }[] = await this.posts.query(
      `SELECT count(DISTINCT lower(tag))::int AS total
       FROM posts p, unnest(p.tags) AS tag`,
    );
    return { items, total };
  }
}
