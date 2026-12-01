import { ApiProperty } from '@nestjs/swagger';
import type { User } from './user.entity.js';

export class AuthorResponse {
  @ApiProperty({ type: String, format: 'uuid' })
  id: string;

  @ApiProperty({ type: String })
  name: string;
}

// O que qualquer visitante vê de um usuário: nunca o email.
export function toAuthorResponse({
  id,
  name,
}: Pick<User, 'id' | 'name'>): AuthorResponse {
  return { id, name };
}
