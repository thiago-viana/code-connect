import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { z } from 'zod';
import { LinkResponse } from './link.response.js';

export const MAX_LIMIT = 50;

/** Campos de paginação, para compor os esquemas de query string. */
export const paginationShape = {
  page: z.coerce
    .number({ error: 'Página inválida.' })
    .int('Página inválida.')
    .min(1, 'Página inválida.')
    .max(10_000, 'Página inválida.')
    .default(1),
  limit: z.coerce
    .number({ error: 'Limite inválido.' })
    .int('Limite inválido.')
    .min(1, 'Limite inválido.')
    .max(MAX_LIMIT, `O limite máximo é ${MAX_LIMIT}.`)
    .default(12),
};

export const paginationSchema = z.object(paginationShape);

export type PaginationDto = z.infer<typeof paginationSchema>;

export class PageLinksResponse {
  @ApiProperty({ type: () => LinkResponse })
  self: LinkResponse;

  @ApiPropertyOptional({ type: () => LinkResponse })
  prev?: LinkResponse;

  @ApiPropertyOptional({ type: () => LinkResponse })
  next?: LinkResponse;
}

export class PageResponse {
  @ApiProperty({ type: Number })
  page: number;

  @ApiProperty({ type: Number })
  limit: number;

  @ApiProperty({ type: Number })
  total: number;

  @ApiProperty({ type: () => PageLinksResponse })
  _links: PageLinksResponse;
}

type Query = Record<string, string | string[] | undefined>;

/** Metadados de uma página, com os links que preservam os filtros. */
export function toPage(
  path: string,
  query: Query,
  { page, limit }: PaginationDto,
  total: number,
): Pick<PageResponse, keyof PageResponse> {
  const link = (target: number): LinkResponse => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      for (const item of [value].flat()) {
        if (item !== undefined) params.append(key, item);
      }
    }
    params.set('page', String(target));
    params.set('limit', String(limit));
    return { href: `${path}?${params}` };
  };

  return {
    page,
    limit,
    total,
    _links: {
      self: link(page),
      ...(page > 1 && { prev: link(page - 1) }),
      ...(page * limit < total && { next: link(page + 1) }),
    },
  };
}
