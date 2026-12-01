import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LinkResponse } from '../common/link.response.js';
import { PageResponse } from '../common/pagination.js';
import { AuthorResponse, toAuthorResponse } from '../users/author.response.js';
import type { PostView, TagView } from './posts.repository.js';

class PostLinksResponse {
  @ApiProperty({ type: () => LinkResponse })
  self: LinkResponse;

  @ApiProperty({ type: () => LinkResponse })
  comments: LinkResponse;

  @ApiProperty({ type: () => LinkResponse })
  likes: LinkResponse;

  @ApiProperty({ type: () => LinkResponse })
  shares: LinkResponse;

  @ApiPropertyOptional({ type: () => LinkResponse })
  image?: LinkResponse;
}

export class PostResponse {
  @ApiProperty({ type: String, format: 'uuid' })
  id: string;

  @ApiProperty({ type: String })
  title: string;

  @ApiProperty({ type: String })
  description: string;

  @ApiProperty({ type: String, nullable: true })
  code: string | null;

  @ApiProperty({ type: [String] })
  tags: string[];

  @ApiProperty({ type: () => AuthorResponse })
  author: AuthorResponse;

  @ApiProperty({ type: Number })
  likesCount: number;

  @ApiProperty({ type: Number })
  sharesCount: number;

  @ApiProperty({ type: Number })
  commentsCount: number;

  @ApiProperty({ type: Boolean, description: 'Sempre falso para visitantes.' })
  likedByMe: boolean;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: string;

  @ApiProperty({ type: () => PostLinksResponse })
  _links: PostLinksResponse;
}

export class PostListResponse extends PageResponse {
  @ApiProperty({ type: () => [PostResponse] })
  items: PostResponse[];
}

export const postPath = (id: string) => `/v1/posts/${id}`;

export function toPostResponse(post: PostView): PostResponse {
  const self = postPath(post.id);
  return {
    id: post.id,
    title: post.title,
    description: post.description,
    code: post.code,
    tags: post.tags,
    author: toAuthorResponse({ id: post.authorId, name: post.authorName }),
    likesCount: post.likesCount,
    sharesCount: post.sharesCount,
    commentsCount: post.commentsCount,
    likedByMe: post.likedByMe,
    createdAt: post.createdAt.toISOString(),
    _links: {
      self: { href: self },
      comments: { href: `${self}/comments` },
      likes: { href: `${self}/likes` },
      shares: { href: `${self}/shares` },
      ...(post.imageId && { image: { href: `/v1/images/${post.imageId}` } }),
    },
  };
}

class LikeLinksResponse {
  @ApiProperty({ type: () => LinkResponse })
  self: LinkResponse;

  @ApiProperty({ type: () => LinkResponse })
  post: LinkResponse;
}

export class LikeResponse {
  @ApiProperty({ type: String, format: 'uuid' })
  postId: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: string;

  @ApiProperty({ type: Number })
  likesCount: number;

  @ApiProperty({ type: () => LikeLinksResponse })
  _links: LikeLinksResponse;
}

class ShareLinksResponse {
  @ApiProperty({ type: () => LinkResponse })
  post: LinkResponse;
}

export class ShareResponse {
  @ApiProperty({ type: String, format: 'uuid' })
  id: string;

  @ApiProperty({ type: String, format: 'uuid' })
  postId: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: string;

  @ApiProperty({ type: Number })
  sharesCount: number;

  @ApiProperty({ type: () => ShareLinksResponse })
  _links: ShareLinksResponse;
}

class TagLinksResponse {
  @ApiProperty({ type: () => LinkResponse })
  posts: LinkResponse;
}

export class TagResponse {
  @ApiProperty({ type: String })
  name: string;

  @ApiProperty({ type: Number })
  postsCount: number;

  @ApiProperty({ type: () => TagLinksResponse })
  _links: TagLinksResponse;
}

export class TagListResponse extends PageResponse {
  @ApiProperty({ type: () => [TagResponse] })
  items: TagResponse[];
}

export function toTagResponse({ name, postsCount }: TagView): TagResponse {
  return {
    name,
    postsCount,
    _links: {
      posts: { href: `/v1/posts?${new URLSearchParams({ q: name })}` },
    },
  };
}
