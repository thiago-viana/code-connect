import { CurrentUser, Public } from '@nestjs/authentication';
import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  Post,
  Query,
  Res,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { ErrorResponse } from '../common/error.response.js';
import { toPage } from '../common/pagination.js';
import { assertPostExists } from '../posts/post-lookup.js';
import { postPath } from '../posts/post.response.js';
import { PostsRepository } from '../posts/posts.repository.js';
import type { User } from '../users/user.entity.js';
import {
  CommentListResponse,
  CommentResponse,
  toCommentResponse,
} from './comment.response.js';
import { CommentsRepository } from './comments.repository.js';
import {
  createCommentSchema,
  listCommentsSchema,
  type CreateCommentDto,
  type ListCommentsDto,
} from './comments.schemas.js';

@ApiTags('comments')
@ApiNotFoundResponse({ type: ErrorResponse })
@ApiBadRequestResponse({ type: ErrorResponse })
@Controller({ path: 'posts/:postId/comments', version: '1' })
export class PostCommentsController {
  constructor(
    private readonly commentsRepository: CommentsRepository,
    private readonly postsRepository: PostsRepository,
  ) {}

  @Public()
  @ApiSecurity({})
  @Get()
  @Header('Cache-Control', 'public, no-cache')
  @ApiOperation({ summary: 'Comentários de um post, ou respostas de um deles' })
  @ApiOkResponse({ type: CommentListResponse })
  async list(
    @Param('postId') postId: string,
    @Query({ schema: listCommentsSchema }) query: ListCommentsDto,
  ): Promise<CommentListResponse> {
    await assertPostExists(this.postsRepository, postId);
    const { items, total } = await this.commentsRepository.findPage(
      postId,
      query,
    );
    return {
      items: items.map(toCommentResponse),
      ...toPage(
        `${postPath(postId)}/comments`,
        { parentId: query.parentId },
        query,
        total,
      ),
    };
  }

  @Post()
  @ApiOperation({ summary: 'Comenta ou responde um comentário' })
  @ApiCreatedResponse({
    type: CommentResponse,
    headers: { Location: { schema: { type: 'string' } } },
  })
  @ApiUnauthorizedResponse({ type: ErrorResponse })
  @ApiUnprocessableEntityResponse({ type: ErrorResponse })
  async create(
    @Param('postId') postId: string,
    @Body({ schema: createCommentSchema }) body: CreateCommentDto,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) response: Response,
  ): Promise<CommentResponse> {
    await assertPostExists(this.postsRepository, postId);
    // Um nível só: o pai é um comentário de primeiro nível deste post.
    if (body.parentId) {
      const parent = await this.commentsRepository.findView(body.parentId);
      if (!parent || parent.postId !== postId || parent.parentId) {
        throw new UnprocessableEntityException(
          'parentId: Não é possível responder a este comentário.',
        );
      }
    }
    const id = await this.commentsRepository.create({
      ...body,
      postId,
      authorId: user.id,
    });
    const comment = toCommentResponse(
      (await this.commentsRepository.findView(id))!,
    );
    response.setHeader('Location', comment._links.self.href);
    return comment;
  }
}
