import { CurrentUser, Public } from '@nestjs/authentication';
import { Body, Controller, Get, Header, Post, Res } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { CredentialsService } from '../auth/credentials.service.js';
import { ErrorResponse } from '../common/error.response.js';
import { toUserResponse, UserResponse } from './user.response.js';
import type { User } from './user.entity.js';
import { createUserSchema, type CreateUserDto } from './users.schemas.js';

@ApiTags('users')
@Controller({ path: 'users', version: '1' })
export class UsersController {
  constructor(private readonly credentialsService: CredentialsService) {}

  @Public()
  @ApiSecurity({})
  @Post()
  @ApiOperation({ summary: 'Cadastra um usuário' })
  @ApiCreatedResponse({
    type: UserResponse,
    headers: { Location: { schema: { type: 'string' } } },
  })
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiConflictResponse({ type: ErrorResponse })
  async create(
    @Body({ schema: createUserSchema }) body: CreateUserDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<UserResponse> {
    const user = toUserResponse(await this.credentialsService.register(body));
    // Definido só no sucesso: o `@Header()` valeria também para os erros.
    response.setHeader('Location', user._links.self.href);
    return user;
  }

  @Get('me')
  @Header('Cache-Control', 'private, no-cache')
  @ApiOperation({ summary: 'Dados do usuário logado' })
  @ApiOkResponse({ type: UserResponse })
  @ApiUnauthorizedResponse({ type: ErrorResponse })
  me(@CurrentUser() user: User): UserResponse {
    return toUserResponse(user);
  }
}
