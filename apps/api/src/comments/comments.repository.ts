import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isUuid } from '../common/uuid.js';
import { Comment } from './comment.entity.js';
import type { ListCommentsDto } from './comments.schemas.js';

export type CommentView = Pick<
  Comment,
  'id' | 'postId' | 'parentId' | 'text' | 'createdAt' | 'authorId'
> & { authorName: string; repliesCount: number };

type NewComment = Pick<Comment, 'postId' | 'authorId' | 'parentId' | 'text'>;

const SELECT_COMMENTS = `
  SELECT c.id, c.post_id AS "postId", c.parent_id AS "parentId", c.text,
    c.created_at AS "createdAt", c.author_id AS "authorId",
    u.name AS "authorName",
    (SELECT count(*)::int FROM comments r WHERE r.parent_id = c.id)
      AS "repliesCount"
  FROM comments c
  JOIN users u ON u.id = c.author_id
`;

@Injectable()
export class CommentsRepository {
  constructor(
    @InjectRepository(Comment) private readonly comments: Repository<Comment>,
  ) {}

  /** Em ordem de conversa: os mais antigos primeiro. */
  async findPage(
    postId: string,
    { parentId, page, limit }: ListCommentsDto,
  ): Promise<{ items: CommentView[]; total: number }> {
    const where = parentId
      ? 'WHERE c.post_id = $1 AND c.parent_id = $2'
      : 'WHERE c.post_id = $1 AND c.parent_id IS NULL';
    const parameters = parentId ? [postId, parentId] : [postId];
    const next = parameters.length + 1;

    const items: CommentView[] = await this.comments.query(
      `${SELECT_COMMENTS} ${where}
       ORDER BY c.created_at, c.id
       LIMIT $${next} OFFSET $${next + 1}`,
      [...parameters, limit, (page - 1) * limit],
    );
    const [{ total }]: { total: number }[] = await this.comments.query(
      `SELECT count(*)::int AS total FROM comments c ${where}`,
      parameters,
    );
    return { items, total };
  }

  async findView(id: string): Promise<CommentView | null> {
    if (!isUuid(id)) return null;
    const [comment]: CommentView[] = await this.comments.query(
      `${SELECT_COMMENTS} WHERE c.id = $1`,
      [id],
    );
    return comment ?? null;
  }

  async create(data: NewComment): Promise<string> {
    const comment = await this.comments.save(this.comments.create(data));
    return comment.id;
  }
}
