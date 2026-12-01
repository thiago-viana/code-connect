import { ApiProperty } from '@nestjs/swagger';
import { LinkResponse } from '../common/link.response.js';

class TokenLinksResponse {
  @ApiProperty({ type: () => LinkResponse })
  user: LinkResponse;
}

export class TokenResponse {
  @ApiProperty({ type: String })
  accessToken: string;

  @ApiProperty({ type: String, example: 'Bearer' })
  tokenType: 'Bearer';

  @ApiProperty({ type: Number, description: 'Validade em segundos.' })
  expiresIn: number;

  @ApiProperty({ type: () => TokenLinksResponse })
  _links: TokenLinksResponse;
}
