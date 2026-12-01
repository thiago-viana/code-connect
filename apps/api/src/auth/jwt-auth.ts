import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import type { User } from '../users/user.entity.js';
import { UsersRepository } from '../users/users.repository.js';

// Usado pelo guard global: lê o `Authorization: Bearer` e verifica assinatura,
// `exp`, `iss` e `aud` com as opções de `accessToken` do módulo.
@Injectable()
export class JwtAuth extends JwtBearerProvider<User> {
  constructor(
    private readonly usersRepository: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super({ realm: 'code-connect' });
    registry.registerProvider(this);
  }

  // `null` (usuário que não existe mais) rejeita o token.
  validate({ sub }: JwtClaims) {
    return sub ? this.usersRepository.findById(sub) : null;
  }
}
