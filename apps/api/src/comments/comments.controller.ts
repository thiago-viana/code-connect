import { Public } from '@nestjs/authentication';
import {
  Controller,
  Get,
  Header,
  NotFoundException,
  Param,
} from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponse } from '../common/error.response.js';
import { CommentResponse, toCommentResponse } from './comment.response.js';
import { CommentsRepository } from './comments.repository.js';

@ApiTags('comments')
@Public()
@ApiSecurity({})
@Controller({ path: 'comments', version: '1' })
export class CommentsController {
  constructor(private readonly commentsRepository: CommentsRepository) {}

  @Get(':commentId')
  @Header('Cache-Control', 'public, no-cache')
  @ApiOperation({ summary: 'Um comentário' })
  @ApiOkResponse({ type: CommentResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  async findOne(
    @Param('commentId') commentId: string,
  ): Promise<CommentResponse> {
    const comment = await this.commentsRepository.findView(commentId);
    if (!comment) {
      throw new NotFoundException('Comentário não encontrado.');
    }
    return toCommentResponse(comment);
  }
}
