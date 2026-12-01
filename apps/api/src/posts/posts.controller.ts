import { Authenticate, CurrentUser } from '@nestjs/authentication';
import {
  Body,
  Controller,
  Get,
  Header,
  NotFoundException,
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
import { ImagesRepository } from '../images/images.repository.js';
import type { User } from '../users/user.entity.js';
import {
  PostListResponse,
  PostResponse,
  toPostResponse,
} from './post.response.js';
import { PostsRepository } from './posts.repository.js';
import {
  createPostSchema,
  listPostsSchema,
  type CreatePostDto,
  type ListPostsDto,
} from './posts.schemas.js';

const INVALID_IMAGE_MESSAGE = 'imageId: Imagem inexistente ou já usada.';

@ApiTags('posts')
@Controller({ path: 'posts', version: '1' })
export class PostsController {
  constructor(
    private readonly postsRepository: PostsRepository,
    private readonly imagesRepository: ImagesRepository,
  ) {}

  // Acesso opcional: visitantes leem, e quem está logado também vê o que
  // curtiu. Um token inválido continua recebendo 401.
  @Authenticate({ optional: true })
  @ApiSecurity({})
  @ApiSecurity('bearer')
  @Get()
  @Header('Cache-Control', 'private, no-cache')
  @ApiOperation({ summary: 'Feed, com busca full text' })
  @ApiOkResponse({ type: PostListResponse })
  @ApiBadRequestResponse({ type: ErrorResponse })
  async list(
    @Query({ schema: listPostsSchema }) query: ListPostsDto,
    @CurrentUser() user: User | null,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PostListResponse> {
    // Acrescenta ao `Vary` do CORS, em vez de substituí-lo.
    response.vary('Authorization');
    const { items, total } = await this.postsRepository.findPage(
      query,
      user?.id ?? null,
    );
    return {
      items: items.map(toPostResponse),
      ...toPage('/v1/posts', { q: query.q, sort: query.sort }, query, total),
    };
  }

  @Authenticate({ optional: true })
  @ApiSecurity({})
  @ApiSecurity('bearer')
  @Get(':postId')
  @Header('Cache-Control', 'private, no-cache')
  @ApiOperation({ summary: 'Detalhe de um post' })
  @ApiOkResponse({ type: PostResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  async findOne(
    @Param('postId') postId: string,
    @CurrentUser() user: User | null,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PostResponse> {
    response.vary('Authorization');
    return this.load(postId, user?.id ?? null);
  }

  @Post()
  @ApiOperation({ summary: 'Publica um post' })
  @ApiCreatedResponse({
    type: PostResponse,
    headers: { Location: { schema: { type: 'string' } } },
  })
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiUnauthorizedResponse({ type: ErrorResponse })
  @ApiUnprocessableEntityResponse({ type: ErrorResponse })
  async create(
    @Body({ schema: createPostSchema }) body: CreatePostDto,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PostResponse> {
    // Só dá para usar a própria imagem: o id de outra pessoa é recusado.
    if (body.imageId) {
      const image = await this.imagesRepository.findById(body.imageId);
      if (image?.ownerId !== user.id) {
        throw new UnprocessableEntityException(INVALID_IMAGE_MESSAGE);
      }
    }
    const id = await this.postsRepository.create({
      ...body,
      authorId: user.id,
    });
    if (!id) {
      throw new UnprocessableEntityException(INVALID_IMAGE_MESSAGE);
    }
    const post = await this.load(id, user.id);
    response.setHeader('Location', post._links.self.href);
    return post;
  }

  private async load(id: string, viewerId: string | null) {
    const post = await this.postsRepository.findView(id, viewerId);
    if (!post) {
      throw new NotFoundException('Post não encontrado.');
    }
    return toPostResponse(post);
  }
}
