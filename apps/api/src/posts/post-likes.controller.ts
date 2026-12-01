import { CurrentUser } from '@nestjs/authentication';
import {
  ConflictException,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Res,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { ErrorResponse } from '../common/error.response.js';
import type { User } from '../users/user.entity.js';
import type { PostLike } from './post-like.entity.js';
import { assertPostExists } from './post-lookup.js';
import { LikeResponse, postPath } from './post.response.js';
import { PostsRepository } from './posts.repository.js';

@ApiTags('likes')
@ApiUnauthorizedResponse({ type: ErrorResponse })
@ApiNotFoundResponse({ type: ErrorResponse })
@Controller({ path: 'posts/:postId/likes', version: '1' })
export class PostLikesController {
  constructor(private readonly postsRepository: PostsRepository) {}

  @Post()
  @ApiOperation({ summary: 'Curte um post' })
  @ApiCreatedResponse({
    type: LikeResponse,
    headers: { Location: { schema: { type: 'string' } } },
  })
  @ApiConflictResponse({ type: ErrorResponse })
  async create(
    @Param('postId') postId: string,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) response: Response,
  ): Promise<LikeResponse> {
    await assertPostExists(this.postsRepository, postId);
    const like = await this.postsRepository.like(postId, user.id);
    if (!like) {
      throw new ConflictException('Você já curtiu este post.');
    }
    const body = await this.toResponse(like);
    response.setHeader('Location', body._links.self.href);
    return body;
  }

  @Get('me')
  @Header('Cache-Control', 'private, no-cache')
  @ApiOperation({ summary: 'A curtida do usuário logado' })
  @ApiOkResponse({ type: LikeResponse })
  async findMine(
    @Param('postId') postId: string,
    @CurrentUser() user: User,
  ): Promise<LikeResponse> {
    await assertPostExists(this.postsRepository, postId);
    const like = await this.postsRepository.findLike(postId, user.id);
    if (!like) {
      throw new NotFoundException('Você não curtiu este post.');
    }
    return this.toResponse(like);
  }

  @Delete('me')
  @HttpCode(204)
  @ApiOperation({ summary: 'Desfaz a curtida' })
  @ApiNoContentResponse()
  async remove(
    @Param('postId') postId: string,
    @CurrentUser() user: User,
  ): Promise<void> {
    await assertPostExists(this.postsRepository, postId);
    await this.postsRepository.unlike(postId, user.id);
  }

  private async toResponse(like: PostLike): Promise<LikeResponse> {
    const post = postPath(like.postId);
    return {
      postId: like.postId,
      createdAt: like.createdAt.toISOString(),
      likesCount: await this.postsRepository.countLikes(like.postId),
      _links: { self: { href: `${post}/likes/me` }, post: { href: post } },
    };
  }
}
