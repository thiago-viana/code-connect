import { Public } from '@nestjs/authentication';
import { Controller, Get, Header, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponse } from '../common/error.response.js';
import {
  paginationSchema,
  toPage,
  type PaginationDto,
} from '../common/pagination.js';
import { TagListResponse, toTagResponse } from './post.response.js';
import { PostsRepository } from './posts.repository.js';

@ApiTags('tags')
@Public()
@ApiSecurity({})
@Controller({ path: 'tags', version: '1' })
export class TagsController {
  constructor(private readonly postsRepository: PostsRepository) {}

  @Get()
  @Header('Cache-Control', 'public, max-age=60')
  @ApiOperation({ summary: 'Tags em uso, das mais frequentes às menos' })
  @ApiOkResponse({ type: TagListResponse })
  @ApiBadRequestResponse({ type: ErrorResponse })
  async list(
    @Query({ schema: paginationSchema }) query: PaginationDto,
  ): Promise<TagListResponse> {
    const { items, total } = await this.postsRepository.findTags(
      query.page,
      query.limit,
    );
    return {
      items: items.map(toTagResponse),
      ...toPage('/v1/tags', {}, query, total),
    };
  }
}
