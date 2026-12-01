import { ApiProperty } from '@nestjs/swagger';
import { LinkResponse } from '../common/link.response.js';
import type { Image } from './image.entity.js';

class ImageLinksResponse {
  @ApiProperty({ type: () => LinkResponse })
  self: LinkResponse;
}

export class ImageResponse {
  @ApiProperty({ type: String, format: 'uuid' })
  id: string;

  @ApiProperty({ type: String, example: 'image/png' })
  contentType: string;

  @ApiProperty({ type: Number, description: 'Tamanho em bytes.' })
  size: number;

  @ApiProperty({ type: () => ImageLinksResponse })
  _links: ImageLinksResponse;
}

export function toImageResponse(image: Image): ImageResponse {
  return {
    id: image.id,
    contentType: image.contentType,
    size: image.size,
    _links: { self: { href: `/v1/images/${image.id}` } },
  };
}
