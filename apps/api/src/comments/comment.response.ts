import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LinkResponse } from '../common/link.response.js';
import { PageResponse } from '../common/pagination.js';
import { postPath } from '../posts/post.response.js';
import { AuthorResponse, toAuthorResponse } from '../users/author.response.js';
import type { CommentView } from './comments.repository.js';

class CommentLinksResponse {
  @ApiProperty({ type: () => LinkResponse })
  self: LinkResponse;

  @ApiProperty({ type: () => LinkResponse })
  post: LinkResponse;

  @ApiPropertyOptional({ type: () => LinkResponse })
  replies?: LinkResponse;

  @ApiPropertyOptional({ type: () => LinkResponse })
  parent?: LinkResponse;
}

export class CommentResponse {
  @ApiProperty({ type: String, format: 'uuid' })
  id: string;

  @ApiProperty({ type: String, format: 'uuid' })
  postId: string;

  @ApiProperty({ type: String, format: 'uuid', nullable: true })
  parentId: string | null;

  @ApiProperty({ type: String })
  text: string;

  @ApiProperty({ type: () => AuthorResponse })
  author: AuthorResponse;

  @ApiProperty({ type: Number })
  repliesCount: number;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: string;

  @ApiProperty({ type: () => CommentLinksResponse })
  _links: CommentLinksResponse;
}

export class CommentListResponse extends PageResponse {
  @ApiProperty({ type: () => [CommentResponse] })
  items: CommentResponse[];
}

export const commentPath = (id: string) => `/v1/comments/${id}`;

export function toCommentResponse(comment: CommentView): CommentResponse {
  const post = postPath(comment.postId);
  return {
    id: comment.id,
    postId: comment.postId,
    parentId: comment.parentId,
    text: comment.text,
    author: toAuthorResponse({
      id: comment.authorId,
      name: comment.authorName,
    }),
    repliesCount: comment.repliesCount,
    createdAt: comment.createdAt.toISOString(),
    _links: {
      self: { href: commentPath(comment.id) },
      post: { href: post },
      ...(comment.parentId
        ? { parent: { href: commentPath(comment.parentId) } }
        : { replies: { href: `${post}/comments?parentId=${comment.id}` } }),
    },
  };
}
