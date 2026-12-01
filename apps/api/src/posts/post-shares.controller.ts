import { Authenticate, CurrentUser } from '@nestjs/authentication';
import { Controller, Param, Post, Res } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { ErrorResponse } from '../common/error.response.js';
import type { User } from '../users/user.entity.js';
import { assertPostExists } from './post-lookup.js';
import { postPath, ShareResponse } from './post.response.js';
import { PostsRepository } from './posts.repository.js';

@ApiTags('shares')
@Controller({ path: 'posts/:postId/shares', version: '1' })
export class PostSharesController {
  constructor(private readonly postsRepository: PostsRepository) {}

  // Visitantes também compartilham: o número é um indicador, não é confiável.
  @Authenticate({ optional: true })
  @ApiSecurity({})
  @ApiSecurity('bearer')
  @Post()
  @ApiOperation({ summary: 'Registra um compartilhamento' })
  @ApiCreatedResponse({
    type: ShareResponse,
    headers: { Location: { schema: { type: 'string' } } },
  })
  @ApiNotFoundResponse({ type: ErrorResponse })
  async create(
    @Param('postId') postId: string,
    @CurrentUser() user: User | null,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ShareResponse> {
    await assertPostExists(this.postsRepository, postId);
    const share = await this.postsRepository.share(postId, user?.id ?? null);
    const post = postPath(postId);
    // Um compartilhamento não tem URI própria: a que muda é a do post.
    response.setHeader('Location', post);
    return {
      id: share.id,
      postId,
      createdAt: share.createdAt.toISOString(),
      sharesCount: await this.postsRepository.countShares(postId),
      _links: { post: { href: post } },
    };
  }
}
