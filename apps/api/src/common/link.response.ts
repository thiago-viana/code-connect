import { ApiProperty } from '@nestjs/swagger';

export class LinkResponse {
  @ApiProperty({ type: String, example: '/v1/users/me' })
  href: string;
}
