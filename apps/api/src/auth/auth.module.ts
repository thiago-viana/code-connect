import { Module } from '@nestjs/common';
import { UsersController } from '../users/users.controller.js';
import { UsersModule } from '../users/users.module.js';
import { CredentialsService } from './credentials.service.js';
import { JwtAuth } from './jwt-auth.js';
import { TokensController } from './tokens.controller.js';

@Module({
  imports: [UsersModule],
  controllers: [UsersController, TokensController],
  providers: [CredentialsService, JwtAuth],
})
export class AuthModule {}
