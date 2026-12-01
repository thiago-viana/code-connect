# Plano: persistência em PostgreSQL com ORM (`apps/api`)

## Context

Os usuários ficam em um array no `UsersRepository` e somem a cada reinício. A API passa a gravar em um PostgreSQL real, num container do projeto, por meio de um ORM. Rotas, respostas e mensagens não mudam.

## 1. Decisões

**ORM: TypeORM**, com `@nestjs/typeorm` 12. É a integração oficial documentada pelo Nest (a documentação a descreve como um dos ORMs mais maduros), e combina com o framework: entidades com decorators, repositórios por injeção de dependência e migrations próprias. O `@nestjs/drizzle` ainda está em 0.0.2.

Versões: `typeorm` 1.1, `@nestjs/typeorm` 12, `pg` 8. Compatíveis com o Node 24.13 daqui.

**Container:** `postgres:17` (imagem já baixada), porta **5433** no host. Há outro container `postgres` seu na 5432, que não será tocado.

## 2. Docker Compose (raiz)

`docker-compose.yml`:
- `name: code-connect`, serviço `postgres`, sem `container_name` (o nome `postgres` já existe na máquina).
- `127.0.0.1:5433:5432`: acessível só desta máquina.
- Usuário, senha e banco `code_connect`: credenciais só de desenvolvimento, versionadas no repositório público. Produção usa outra `DATABASE_URL`.
- Volume nomeado (dados sobrevivem a `down`) e `healthcheck` com `pg_isready`.
- `docker/postgres/init.sql`, montado em `/docker-entrypoint-initdb.d`, cria o banco `code_connect_test`, para os testes nunca tocarem nos dados de desenvolvimento.

Scripts na raiz: `db:up` (`docker compose up -d --wait`), `db:down` (sem apagar o volume), `db:migrate`, `db:revert`, `db:generate`.

## 3. Aplicação

| Arquivo | Mudança |
|---|---|
| `config/env.ts`, `.env.example`, `.env` | `DATABASE_URL` obrigatória, só `postgres://` ou `postgresql://`; no `.env` local, acrescentar sem alterar o `JWT_SECRET` |
| `users/user.ts` → `users/user.entity.ts` | Entidade `User`, tabela `users`: `id` uuid gerado pelo banco, `name`, `email` único, `password_hash`, `created_at` timestamptz |
| `users/users.repository.ts` | Usa o `Repository<User>` injetado; métodos passam a ser assíncronos |
| `users/users.module.ts` | `TypeOrmModule.forFeature([User])` |
| `app.module.ts` | `TypeOrmModule.forRootAsync`, com `autoLoadEntities` e `synchronize: false` |
| `database/data-source.ts` | `DataSource` do CLI; compartilha opções com o módulo |
| `database/migrations/` | Migration que cria a tabela |
| `auth/credentials.service.ts`, `auth/jwt-auth.ts` | `await` nas buscas |

Pontos de cuidado:
- **Email duplicado:** quem garante é a restrição única do banco, não uma consulta prévia, porque duas requisições simultâneas passariam pela consulta. O erro `23505` dessa restrição vira o `409` atual; qualquer outro erro sobe.
- **`findById` com id que não é uuid:** o Postgres lançaria erro (`22P02`) e a API responderia `500`. Retornar `null`, que vira `401`.
- **UUID:** usar `gen_random_uuid()`, nativo, sem instalar extensão; conferir o SQL gerado.
- **Colunas com tipo explícito:** não depender dos metadados de decorator do compilador.
- **`removeComments`, ESM:** imports com `.js`; o CLI roda sobre o build (`dist/database/data-source.js`).

**Migrations:** listadas por classe, não por glob, para funcionarem no build e no Vitest. Rodam sozinhas ao iniciar fora de produção; em produção, por `pnpm db:migrate` antes de subir. `synchronize` fica sempre desligado.

## 4. Testes

- **Unitários** (sem banco): `UsersRepository` com `Repository` simulado (email normalizado, `23505` → `null`, outros erros sobem, id inválido não consulta); `CredentialsService` com repositório simulado.
- **E2E** (contra `code_connect_test`): os 22 atuais seguem valendo, com a tabela esvaziada antes de cada teste e arquivos em série. A limpeza se recusa a rodar se o nome do banco não terminar em `_test`.
- Novos e2e: cadastros simultâneos com o mesmo email (um `201`, os demais `409`); usuário persiste após fechar e abrir a aplicação; token com `sub` que não é uuid recebe `401`; no banco, só o hash é gravado.

## 5. Documentação

`CLAUDE.md`: Docker e porta, scripts `db:*`, `DATABASE_URL`, fluxo de migrations, e2e exige o banco no ar; remover o trecho dos dados em memória. Salvar este plano em `plans/persistencia-postgres.md`.

## Efeitos

- `pnpm dev:api` e os e2e passam a exigir `pnpm db:up`; os testes unitários não.
- Os usuários em memória da API que está no ar se perdem; a API será reiniciada ao instalar as dependências.
- Fora do escopo: ligar o front à API, paginação, throttler, backup, commit.

## Verificação

1. `pnpm db:up`: container saudável na 5433, os dois bancos existem, e o container da 5432 continua intacto.
2. `pnpm lint`, `pnpm build`, `pnpm test`, `pnpm test:e2e:api`; Prettier.
3. Migration: aplicar, reverter e reaplicar num banco; `db:generate` não deve achar diferenças entre entidade e tabela.
4. API real: cadastrar, conferir a linha no Postgres com `psql`, **reiniciar a API e o container**, fazer login e ler `/me` com o mesmo usuário.
5. Sem banco e sem `DATABASE_URL`: erros claros. Com `NODE_ENV=production`, migrations não rodam sozinhas.
6. Deixar a API no ar ao final, em modo watch, com Swagger respondendo.
