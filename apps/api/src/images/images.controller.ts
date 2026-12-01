import { CurrentUser, Public } from '@nestjs/authentication';
import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Req,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { StorageDisk, serveFile, uploadToDisk } from '@nestjs/storage';
import type { StoredUpload } from '@nestjs/storage';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiPayloadTooLargeResponse,
  ApiSecurity,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnsupportedMediaTypeResponse,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { ErrorResponse } from '../common/error.response.js';
import type { User } from '../users/user.entity.js';
import { ImageResponse, toImageResponse } from './image.response.js';
import { IMAGE_CONTENT_TYPES, IMAGE_MAX_BYTES } from './images.constants.js';
import { ImagesRepository } from './images.repository.js';

@ApiTags('images')
@Controller({ path: 'images', version: '1' })
export class ImagesController {
  constructor(
    private readonly imagesRepository: ImagesRepository,
    private readonly disk: StorageDisk,
  ) {}

  @Post()
  // O tipo é conferido pelo conteúdo do arquivo, e o tamanho, antes de gravar.
  @UseInterceptors(
    FileInterceptor('file', {
      storage: uploadToDisk({ contentTypes: IMAGE_CONTENT_TYPES }),
      limits: { fileSize: IMAGE_MAX_BYTES, files: 1, fields: 0 },
    }),
  )
  @ApiOperation({ summary: 'Envia uma imagem (JPEG, PNG ou WebP, até 5 MB)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiCreatedResponse({
    type: ImageResponse,
    headers: { Location: { schema: { type: 'string' } } },
  })
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiUnauthorizedResponse({ type: ErrorResponse })
  @ApiPayloadTooLargeResponse({ type: ErrorResponse })
  @ApiUnsupportedMediaTypeResponse({ type: ErrorResponse })
  async create(
    @UploadedFile() file: StoredUpload | undefined,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ImageResponse> {
    if (!file) {
      throw new BadRequestException('file: Envie uma imagem.');
    }
    let image;
    try {
      image = await this.imagesRepository.create({
        ownerId: user.id,
        key: file.key,
        contentType: file.contentType,
        size: file.size,
      });
    } catch (error) {
      // Sem o registro, o arquivo ficaria órfão.
      await this.disk.delete(file.key);
      throw error;
    }
    const body = toImageResponse(image);
    response.setHeader('Location', body._links.self.href);
    return body;
  }

  @Public()
  @ApiSecurity({})
  @Get(':imageId')
  @ApiOperation({ summary: 'O arquivo de uma imagem' })
  @ApiOkResponse({ description: 'O conteúdo do arquivo.' })
  @ApiNotFoundResponse({ type: ErrorResponse })
  async findOne(
    @Param('imageId') imageId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const image = await this.imagesRepository.findById(imageId);
    if (!image) {
      throw new NotFoundException('Imagem não encontrada.');
    }
    // O conteúdo de um id nunca muda, então pode ficar em cache.
    return serveFile(this.disk, image.key, {
      req: request,
      res: response,
      disposition: 'inline',
      cacheControl: 'public, max-age=31536000, immutable',
    });
  }
}
