import { ApiProperty } from '@nestjs/swagger';
import { LinkResponse } from '../common/link.response.js';
import type { User } from './user.entity.js';

class UserLinksResponse {
  @ApiProperty({ type: () => LinkResponse })
  self: LinkResponse;
}

export class UserResponse {
  @ApiProperty({ type: String, format: 'uuid' })
  id: string;

  @ApiProperty({ type: String })
  name: string;

  @ApiProperty({ type: String, format: 'email' })
  email: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: string;

  @ApiProperty({ type: () => UserLinksResponse })
  _links: UserLinksResponse;
}

// Os campos são copiados um a um para o hash da senha nunca sair da API.
export function toUserResponse(user: User): UserResponse {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
    // Ainda não existe `GET /users/:id`: o usuário se lê em `/users/me`.
    _links: { self: { href: '/v1/users/me' } },
  };
}
