import type { User } from '../users/user.entity.js';

// Tipa o `@CurrentUser()` e o retorno de `TokenService.issue()`.
declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: User;
    refreshTokens: false;
  }
}
