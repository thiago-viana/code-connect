# Plano: cadastro, login JWT e usuário logado (`apps/api`)

## Context

As telas de login e cadastro existem no `web`, mas a `api` ainda é o scaffold. Esta entrega cria os 3 endpoints de autenticação, com Swagger e usuários em um array em memória.

**Decisão sua:** seguir a documentação atual do Nest 12, com `@nestjs/authentication` (guard global, `@Public()`, `@CurrentUser()`, hash scrypt). O pacote está em 0.1.8 e pode mudar: fixar a versão exata.

Referências: docs.nestjs.com/security/authentication e /tutorials/rest-api-jwt-authentication. As regras REST do `CLAUDE.md` prevalecem sobre as URLs do tutorial.

## 1. Endpoints

| Rota | Auth | Sucesso | Erros |
|---|---|---|---|
| `POST /v1/users` `{ name, email, password }` | pública | `201` + `Location: /v1/users/me` | `400`, `409` email já cadastrado |
| `POST /v1/tokens` `{ email, password }` | pública | `200` `{ accessToken, tokenType, expiresIn, _links }`, `Cache-Control: no-store` | `400`, `401` mesma mensagem para email ou senha errados |
| `GET /v1/users/me` | Bearer | `200`, `Cache-Control: private, no-cache` | `401` |

- Login como `/tokens`: URI com substantivo. `200`, como na documentação, porque o token não é guardado nem tem URI própria.
- `Location` aponta para `/v1/users/me` porque não há `GET /users/:id` nesta entrega.
- Usuário na saída: `{ id, name, email, createdAt, _links }`; nunca o hash da senha.
- Regras iguais às da tela: nome obrigatório; email válido; senha de 8 a 128 caracteres. Nome e email aparados; email em minúsculas. No login, sem mínimo de senha.
- JWT HS256, 1 hora, sem refresh token (não pedido). O guard carrega o usuário a cada requisição: token de usuário inexistente recebe `401`.

## 2. Dependências

`@nestjs/authentication@0.1.8` (exata), `@nestjs/swagger`, `@nestjs/config`, `zod` (4.2+). Todas da documentação; nenhuma exige compilação nativa.

## 3. Estrutura

```
src/
  app.setup.ts            versionamento por URI e Swagger, usado por main.ts e pelos e2e
  config/env.ts           esquema: NODE_ENV, PORT, JWT_SECRET (mínimo de 32)
  users/  users.module, users.controller, users.repository (array), user.ts, users.schemas, user.response
  auth/   auth.module, tokens.controller, credentials.service, jwt-auth.ts (JwtBearerProvider), auth.schemas, token.response, authentication.types (tipo do @CurrentUser)
```

- **`UsersRepository`:** array privado; `create` (síncrono: verifica o email e insere, sem brecha para duplicar), `findByEmail`, `findById`. Único ponto a trocar quando houver banco.
- **`CredentialsService`:** `register` e `verify`. `verify` sempre chama `PasswordHasher.verify`, mesmo sem usuário, para o tempo de resposta não revelar emails cadastrados. O `409` do cadastro revela, e isso é aceito.
- **Dependências entre módulos:** `AuthModule` importa `UsersModule`; como o cadastro precisa de `CredentialsService`, o `UsersController` fica registrado no `AuthModule`, evitando ciclo.
- **`AppModule`:** `ConfigModule` (global, valida o ambiente), `AuthenticationModule.forRootAsync` com `refreshToken: false`, e `APP_PIPE` com `StandardSchemaValidationPipe`.
- **`GET /`** do scaffold recebe `@Public()`, para continuar respondendo `200`.
- **Validação:** esquemas Zod com `@Body({ schema })`, que também geram o corpo no Swagger. Mensagens em português, as mesmas da tela.

## 4. Swagger

UI em `/docs`, JSON em `/docs-json`. `addBearerAuth` + `addSecurityRequirements('bearer')`; `@ApiSecurity({})` nas rotas públicas. Respostas documentadas com classes `@ApiProperty`, incluindo os erros. Desligado com `NODE_ENV=production`, porque os guards não protegem essas rotas.

## 5. Ambiente

`apps/api/.env.example` com `JWT_SECRET=` (versionado). Criar `apps/api/.env` local, já ignorado pelo git, com segredo gerado por `openssl`. Sem `JWT_SECRET`, a API não sobe. Os testes usam um valor próprio nas configs do Vitest.

## 6. Testes

- **Unitários:** `UsersRepository` (duplicado, email normalizado, busca), `CredentialsService` (hash diferente da senha, credenciais certas e erradas, usuário inexistente).
- **E2E:** cadastro (`201`, `Location`, sem senha na resposta), `409`, cada `400`; login (`200`, `401` idênticos); `/me` com token válido, sem token, adulterado, expirado e de usuário inexistente; `GET /`; documento do Swagger com as 3 rotas. `PasswordHasher` com custo menor só nos testes.

## 7. Documentação

`CLAUDE.md`: módulos novos, `JWT_SECRET`, guard global (rota nova é privada por padrão), Swagger, Zod como validação, dados em memória. Salvar este plano em `plans/autenticacao-api.md`.

## Limites conhecidos

- Usuários somem quando a API reinicia (inclusive ao salvar arquivos no modo watch), e os tokens emitidos passam a receber `401`.
- A tela de login diz "Email ou usuário"; a API aceita só email, porque o cadastro não tem nome de usuário.
- Fora do escopo: ligar o `web` à API (CORS), limite de tentativas de login (`@nestjs/throttler`, recomendado antes de publicar), refresh token, logout, recuperação de senha, commit.

## Verificação

1. `pnpm lint`, `pnpm build`, `pnpm test`, `pnpm test:e2e:api`.
2. Subir o build em porta própria e percorrer com `curl`: cadastro, login, `/me`, e os erros; conferir cabeçalhos e `/docs-json`.
3. Subir sem `JWT_SECRET` e confirmar que falha com mensagem clara; com `NODE_ENV=production`, `/docs` não existe.
4. Abrir `/docs` no Chrome headless e conferir que a UI carrega e tem o botão Authorize.
