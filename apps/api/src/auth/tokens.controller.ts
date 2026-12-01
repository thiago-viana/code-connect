import { Public, TokenService } from '@nestjs/authentication';
import {
  Body,
  Controller,
  Header,
  HttpCode,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ErrorResponse } from '../common/error.response.js';
import { createTokenSchema, type CreateTokenDto } from './auth.schemas.js';
import { CredentialsService } from './credentials.service.js';
import { TokenResponse } from './token.response.js';

@ApiTags('tokens')
@Public()
@ApiSecurity({})
@Controller({ path: 'tokens', version: '1' })
export class TokensController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly tokenService: TokenService,
  ) {}

  // 200, e não 201: o token não é armazenado nem tem URI própria.
  @Post()
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'Login: emite um token de acesso (JWT)' })
  @ApiOkResponse({ type: TokenResponse })
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiUnauthorizedResponse({ type: ErrorResponse })
  async create(
    @Body({ schema: createTokenSchema }) body: CreateTokenDto,
  ): Promise<TokenResponse> {
    const user = await this.credentialsService.verify(
      body.email,
      body.password,
    );
    if (!user) {
      throw new UnauthorizedException('Email ou senha inválidos.');
    }
    const { accessToken, expiresIn } = await this.tokenService.issue(user.id, {
      method: 'password',
      claims: { amr: ['pwd'] },
    });
    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn,
      _links: { user: { href: '/v1/users/me' } },
    };
  }
}
