# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Visão geral

Monorepo com pnpm workspaces (`apps/*`), um único lockfile e um único repositório git, ambos na raiz:

- `apps/web`: React 19 + Vite, TypeScript 7 (porta 5173).
- `apps/api`: NestJS 12 sobre Express, TypeScript 6 (porta `PORT`, padrão 3000).

A `api` tem cadastro, login (JWT), dados do usuário logado, posts (com curtidas, compartilhamentos, comentários, tags e imagens) e busca full text, com PostgreSQL e TypeORM; o `web` tem login, cadastro, o feed, o detalhe de um post e a publicação, todos integrados à API. Visitantes leem o feed e os posts; curtir, comentar e publicar exigem login. Os apps se comunicam por HTTP, com CORS na API; não há proxy no Vite nem pacote compartilhado, então os tipos das respostas são declarados no `web` (`src/api/auth.ts`). Para usar o app, são precisos o banco (`pnpm db:up`) e o `pnpm dev`.

## Comandos

Execute tudo a partir da raiz. Há scripts prontos no `package.json` (`dev`, `build` e `lint` para os dois apps; com sufixo `:web` ou `:api` para um só):

```bash
pnpm dev               # web e api em paralelo, em modo watch
pnpm build
pnpm lint
pnpm test              # testes unitários dos dois apps
pnpm test:web          # Vitest + Testing Library (jsdom)
pnpm test:api          # testes unitários (Vitest)
pnpm test:e2e:api      # testes e2e (Vitest + supertest); exige o banco no ar
pnpm db:up             # sobe o Postgres (docker-compose.yml) e espera ficar saudável
pnpm db:down           # remove o container; os dados ficam no volume
pnpm db:migrate        # aplica as migrations (db:revert desfaz a última)
pnpm db:generate src/database/migrations/<Nome>  # migration a partir das entidades
pnpm db:seed           # popula posts, comentários etc. de exemplo (não roda em produção)
pnpm test:a11y         # acessibilidade do web (Playwright + axe); fora do `pnpm test`
pnpm start:api         # roda apps/api/dist (exige build antes)
pnpm preview:web       # serve apps/web/dist (exige build antes)
```

Para o que não tiver script, `pnpm web <cmd>` e `pnpm api <cmd>` equivalem a `pnpm --filter <app> <cmd>`:

```bash
pnpm api test src/app.controller.spec.ts             # um arquivo de teste
pnpm api test src/app.controller.spec.ts -t "root"   # um teste pelo nome
pnpm api test:watch
pnpm web test src/App.test.tsx -t "login"             # o mesmo no web
pnpm web test:watch
pnpm api format                                      # Prettier; só existe na api
pnpm api exec nest g resource users
pnpm web add <pacote>
```

O `web` usa Vitest 5 e a `api`, Vitest 4.

## Frontend (`apps/web`)

**Atomic design:** componentes ficam em `src/components/`, divididos por nível. Um componente só importa de níveis abaixo do seu; organismos também podem compor outros organismos, e moléculas, outras moléculas.

- `atoms/`: elemento de UI indivisível (`Button`, `Input`), sem regra de negócio.
- `molecules/`: combinação de átomos com uma única função (`SearchField`).
- `organisms/`: seção completa da interface (`Header`, `PostCard`).
- `templates/`: layout da página, sem dados reais.
- `pages/`: template com dados reais; é onde ficam a busca de dados e o estado da página.

Cada componente tem sua pasta, com o teste ao lado: `atoms/Button/Button.tsx` e `atoms/Button/Button.test.tsx`.

**Tailwind:** estilize com classes utilitárias. Não crie CSS por componente nem use `style` inline, exceto para valores calculados em runtime. Cores, espaçamentos e fontes do projeto são tokens do tema, não valores arbitrários (`bg-[#123456]`) repetidos. Os tokens ficam no `@theme` de `src/index.css`. A paleta estende a do Tailwind, com nomes que seguem o Figma: `graphite` é o fundo da página e `dark-gray`, o do cartão e o texto dos campos; `danger` (erros) é a única cor que não vem do Figma. Tamanhos de fonte não são customizados: use a escala padrão do Tailwind (`text-xs`, `text-base`, `text-lg` etc.), com a altura de linha dela, escolhendo o tamanho mais próximo do Figma. As media queries do `ResponsiveBanner` repetem os valores de `md` e `lg`, então altere os dois juntos.

**Imagens:** a pasta `material/` é um download temporário, fora do git, que será apagado depois que as telas estiverem prontas. Pode buscar imagens nela, mas copie cada uma para `apps/web/public/` e referencie a cópia (`/symbol.svg`); nada no código pode depender de `material/`. Fotos e ilustrações raster entram em WebP, e todo `<img>` de arquivo raster declara `width` e `height`.

**Lighthouse:** rode sempre sobre o build (`pnpm build:web && pnpm preview:web`), em janela anônima e com zoom em 100%. No `pnpm dev`, os resultados de desempenho não representam o app publicado.

**Testes:** todo componente (inclusive os de `src/auth/`), em qualquer nível, precisa de um teste do seu uso essencial: o que renderiza com as props principais e a interação para a qual existe. Teste o comportamento visto pelo usuário (queries por role, label ou texto), sem snapshots nem asserções sobre classes do Tailwind. Componente sem teste não está pronto.

**Acessibilidade:** o alvo é WCAG 2.2 nível AA. Os testes ficam em `apps/web/a11y/` (`*.a11y.ts`) e rodam no Google Chrome instalado na máquina, contra o build de produção (porta 5174): `axe.a11y.ts` audita cada tela e `wcag.a11y.ts` cobre critérios que o axe não verifica por completo. Toda tela nova entra na lista de `a11y/pages.ts` (com `title` quando difere do nome) e define seu título com `src/hooks/useDocumentTitle.ts`. O nome acessível de um controle contém o texto visível (WCAG 2.5.3): `PostAction` usa um rótulo `sr-only` ao lado do número, e não `aria-label`. Passar nos testes não prova conformidade: parte dos critérios só se avalia manualmente.

**Layout do app (feed, detalhe, publicar):** as três telas usam o `AppTemplate`, com o `SideMenu` (menu lateral a partir de `lg`; abaixo, logo e "Publicar" no topo e a navegação fixa na base, só em janelas altas: variante `tall`). O último item do menu muda com a sessão: **Login** (visitante) ou **Sair**. `useAppMenu` entrega as props do menu e o aviso de falha de sessão. O `PostCard` serve ao feed e ao detalhe (`variant`); no feed a descrição é um resumo cortado no texto (`excerpt`), nunca por CSS (`line-clamp`), para não esconder conteúdo ao ampliar a fonte. Perfil e Sobre nós ainda não têm tela: os links levam a `/`. Os contornos de foco sobre o painel `medium-gray` (comentários) usam `dark-gray`, e formulários nele ficam numa caixa `dark-gray`, porque o verde não tem contraste suficiente sobre o cinza.

**Feed e busca:** a busca (termos `q`, todos precisam casar) e a ordem (`sort`: `-createdAt` ou `-likes`) ficam na URL (`/?q=react&sort=-likes`); o filtro é do backend. `usePagedList` carrega as páginas ("Carregar mais"), descarta respostas atrasadas e não repete itens. Curtir é otimista e volta atrás na falha (`usePostActions`); compartilhar usa o Web Share ou copia o link e depois conta o compartilhamento.

**Autenticação (telas):** `LoginPage` (`/login`) e `RegisterPage` (`/cadastro`) compartilham o `AuthTemplate`, que não conhece nenhuma das duas: recebe `banner`, `title`, `subtitle`, o formulário (`children`), `footer` e `density` (`comfortable` no login, `compact` no cadastro, como no Figma). Os formulários usam `src/hooks/useValidatedForm.ts`, que lê o `FormData`, guarda erros, foca o primeiro campo inválido e controla o envio: `pending`, bloqueio de duplo envio e `formError`. A função `validate` deve criar os erros na ordem dos campos. Um `ApiError` lançado por `onSubmit` vai para o campo de mesmo `name` ou vira erro geral (`FormAlert`); o `name` dos campos deve ser o mesmo da API. Durante o envio o botão usa `aria-disabled`, não `disabled`, para manter o foco. Github, Gmail e "Esqueci a senha" não têm ação: a API não oferece.

**Chamadas à API:** o front usa `fetch`, **somente** em `src/api/client.ts` (`request`), que adiciona o token, aplica o tempo limite e converte falhas em `ApiError` (`status` 0 é falta de conexão). Cada endpoint ganha uma função tipada em `src/api/`; não use `fetch` fora dali nem adicione axios. O endereço vem de `VITE_API_URL` (padrão `http://localhost:3000`, veja `apps/web/.env.example`); a origem do front precisa estar em `CORS_ORIGINS` na API.

**Sessão:** `src/auth/` tem o `AuthProvider`, o `useAuth` e os guards `RequireAuth` e `GuestOnly`, aplicados como rotas de layout em `src/App.tsx`. O redirecionamento após o login vem do `GuestOnly`, sem `navigate` na página; ele volta à página de onde o visitante veio (`state.from`, só caminhos internos: `returnPath`), que o `RequireAuth` e o `useRequireLogin` (curtir, responder) gravam. Só um `401` apaga o token; falha de rede mostra a opção de tentar de novo. "Lembrar-me" decide entre `localStorage` e `sessionStorage` (`tokenStorage.ts`). Um token acessível ao JavaScript pode ser lido em caso de XSS: não use `dangerouslySetInnerHTML`. Não há rota de logout: o JWT vale até expirar. `/` (feed) e `/posts/:postId` são públicas e esperam a sessão sair de `loading`; só `/publicar` exige login. Páginas públicas chamam a API por `withToken` (`useAuth`): um `401` encerra a sessão e, nas leituras (`anonymousFallback`), repete a chamada como visitante. Se a sessão falhar por rede, o feed é lido como visitante e o aviso oferece "Tentar novamente". Rotas desconhecidas, como `/esqueci-a-senha`, levam a `/`.

**Imagens de posts:** vêm da API (`_links.image`, via `postImageUrl`); sem imagem, `/post-placeholder.webp`. O upload (`api/images.ts`) vai antes da publicação, e o `ImageField` entrega o `File` por estado, e não pelo `FormData`.

**Testes com a API:** os unitários substituem o `fetch` com `mockApi` (`src/test/api.ts`) e usam `renderWithApp` (`src/test/render.tsx`) quando precisam de rota e sessão. Os de acessibilidade simulam as respostas em `a11y/pages.ts`; não dependem da API no ar.

**Design:** o Figma é a referência (arquivo `kfnYMNkGBBUIjSxzFnocbZ`, página "Projeto completo"), com frames de desktop, tablet e mobile. Cadastro: `155:3469`, `155:3344`, `155:3220`. Login: `155:3785`, `155:3661`, `155:3537`.

## Backend (`apps/api`)

A API segue os princípios REST:

- **Recursos:** URIs usam substantivos no plural em kebab-case, sem verbos (`/posts`, `/posts/:postId/comments`). Aninhe no máximo um nível; filtros vão na query string.
- **Métodos:** `GET` é seguro, sem efeitos colaterais; `PUT` substitui o recurso inteiro e `DELETE` remove, ambos idempotentes; `PATCH` altera parcialmente; `POST` cria. Uma ação que não é CRUD vira recurso (`POST /posts/:postId/likes`, não `/posts/:postId/like`).
- **Status:** `200` com corpo; `201` com header `Location` ao criar; `204` sem corpo; `400` requisição inválida; `401` não autenticado; `403` sem permissão; `404` inexistente; `409` conflito; `422` regra de negócio violada. Nunca retorne `200` com erro no corpo. O Nest responde `200` a `DELETE` por padrão: use `@HttpCode(204)` quando não houver corpo.
- **Erros:** lance as exceções HTTP do Nest, para manter um formato único de erro, e não exponha detalhes internos.
- **Stateless:** nenhum estado de sessão em memória entre requisições; cada uma carrega sua autenticação.
- **Representações:** JSON, com DTOs de entrada validados e de saída explícitos; não exponha entidades de persistência.
- **Coleções:** sempre paginadas, com filtro e ordenação por query string (`?page=1&limit=20&sort=-createdAt`).
- **Cache:** defina `Cache-Control` nos `GET` conforme o recurso; o Express já gera `ETag`.
- **Interface uniforme:** inclua links (`_links`) para o próprio recurso, os relacionados e as páginas da coleção (HATEOAS).
- **Versionamento:** por URI (`/v1/posts`), com nova versão apenas em mudanças incompatíveis.

**Endpoints:** `POST /v1/users` (cadastro), `POST /v1/tokens` (login), `GET /v1/users/me`, `GET|POST /v1/posts` e `GET /v1/posts/:postId` (leitura aberta, com `?q=&sort=&page=&limit=`), `POST /v1/posts/:postId/likes` e `GET|DELETE .../likes/me`, `POST .../shares`, `GET|POST .../comments` e `GET /v1/comments/:commentId`, `GET /v1/tags`, `POST /v1/images` (multipart) e `GET /v1/images/:imageId`. Controllers declaram a versão (`@Controller({ path: 'users', version: '1' })`).

**Posts (`src/posts`, `src/comments`, `src/images`):** entidades `Post`, `PostLike` (chave composta: uma curtida por usuário), `PostShare` (`user_id` nulo para visitantes), `Comment` (um nível: `parent_id` só aponta para um comentário de primeiro nível do mesmo post; senão, `422`) e `Image`. Autor é sempre `{ id, name }` (`toAuthorResponse`): nunca o email. Contagens e `likedByMe` vêm na mesma consulta do feed (SQL com parâmetros nos repositórios; a ordem sai de uma lista fixa). Coleções usam `common/pagination.ts` (`page`, `limit` até 50, `_links`). Leitura aberta usa `@Authenticate({ optional: true })` (token inválido continua `401`); acrescente `Vary: Authorization` com `response.vary`, e não com `@Header('Vary')`, que apagaria o `Vary: Origin` do CORS.

**Busca full text:** a coluna `posts.search_vector` é gerada pelo banco (`posts_search_vector`: título A, tags B, descrição C, código D, config `portuguese`) com índice GIN. Tudo passa por `search_normalize`, que tira os acentos e leva plurais ao singular (`ões`/`ães` → `ão`; `ais`/`eis`/`uis` → `al`/`el`/`ul`), porque o stemmer sozinho não casa "botao" com "botões"; consultas usam `websearch_to_tsquery`, um termo por `q`, combinados com `&&`. Mudou o vetor? É uma migration: o `db:generate` não enxerga a expressão (guardada em `typeorm_metadata`).

**Imagens:** `@nestjs/storage` (versão fixada: 0.x), disco `images` em `STORAGE_DIR` (padrão `apps/api/storage`, fora do git). `uploadToDisk` confere o tipo pelo conteúdo (JPEG, PNG, WebP) e o limite de 5 MB antes de gravar; só o dono usa a imagem, e uma só vez, num post. Em produção com várias instâncias, troque o `LocalDisk` por um `S3Disk` em `app.module.ts`. Nos e2e, use `InMemoryDisk` (`test/app.ts`).

**Seed:** `pnpm db:seed` roda `src/database/run-seed.ts` (migrations + `seed.ts`) com ids fixos e `ON CONFLICT DO NOTHING`: rodar de novo não duplica. Usuários `*@seed.example.com`, senha em `seed-data.ts`. As ilustrações estão em `apps/api/seed/images`.

**Ambiente:** a API não sobe sem `DATABASE_URL` e `JWT_SECRET` (mínimo de 32 caracteres). Copie `apps/api/.env.example` para `.env`. Variáveis novas entram no esquema de `src/config/env.ts`. Os e2e usam valores próprios, em `vitest.config.e2e.ts`.

**Autenticação (API):** usa `@nestjs/authentication` (versão fixada: o pacote está em 0.x), não Passport nem `@nestjs/jwt`. O guard é global, então **toda rota nova é privada**; para abrir uma, use `@Public()` junto com `@ApiSecurity({})`; para abrir a visitantes mas reconhecer quem está logado, `@Authenticate({ optional: true })` (o `@CurrentUser()` vem `null`). O usuário chega por `@CurrentUser()`, tipado em `src/auth/authentication.types.ts`, e `src/auth/jwt-auth.ts` o carrega a cada requisição. Senhas usam o `PasswordHasher` do pacote; nos testes, substitua-o por `new PasswordHasher({ logN: 10 })`. Nunca devolva a entidade `User`: converta com `toUserResponse`.

**Validação:** esquemas Zod com `@Body({ schema })`, aplicados pelo `StandardSchemaValidationPipe` global; não use `class-validator`. Os esquemas também descrevem os corpos no Swagger; as respostas são classes com `@ApiProperty({ type })`.

**Cabeçalhos:** `@Header()` vale também quando o handler falha. Para os que só cabem no sucesso, como `Location`, use `@Res({ passthrough: true })`.

**Swagger:** UI em `/docs` e JSON em `/docs-json`, desligados com `NODE_ENV=production`. A configuração comum ao `main.ts` e aos e2e fica em `src/app.setup.ts`.

**Banco:** PostgreSQL 17 no container do `docker-compose.yml` da raiz, na porta **5433** (a 5432 fica livre para outros bancos da máquina), com os bancos `code_connect` (desenvolvimento) e `code_connect_test` (e2e). As credenciais do compose valem só localmente. Rode `pnpm db:up` antes de `pnpm dev:api` e dos e2e; os testes unitários não usam banco. `docker/postgres/init.sql` só roda quando o volume é criado.

**ORM:** TypeORM com `@nestjs/typeorm`. Entidades são `*.entity.ts`, registradas no módulo com `TypeOrmModule.forFeature`, e declaram o `type` de cada coluna. O acesso passa por um repositório da aplicação, como o `UsersRepository`. Unicidade é garantida por restrição no banco, traduzindo o erro `23505`, e não por consulta prévia. Valide o formato de ids antes de consultar colunas uuid.

**Migrations:** `synchronize` fica sempre desligado. Para mudar o esquema: altere a entidade, rode `pnpm db:generate`, troque o import de tipos por `import type`, revise o SQL e **inclua a classe na lista de `src/database/database.options.ts`** (não há glob) e a entidade nova em `src/database/entities.ts`. Elas rodam ao iniciar a API, exceto com `NODE_ENV=production`, em que `pnpm db:migrate` é um passo do deploy. A CLI usa o build: não a rode com o `pnpm dev:api` ativo, porque os dois escrevem em `dist/`.

**E2E:** usam `code_connect_test` (ou `TEST_DATABASE_URL`) e rodam um arquivo por vez. Limpe com `clearDatabase` de `test/database.ts`, que se recusa a agir em banco sem o sufixo `_test`; tabela nova deve entrar na lista dela (usa `TRUNCATE ... CASCADE`). `createTestApp` e `signUpAndIn` (`test/app.ts`) montam a aplicação e os usuários.

O `UsersController` é registrado no `AuthModule`, porque o cadastro depende do `CredentialsService` e o inverso criaria um ciclo. A rota `GET /` é exemplo do scaffold e não serve de referência.

## Git

Todos os commits seguem [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/): `<tipo>(<escopo>): <descrição>`.

- **Tipos:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- **Escopo:** `web` ou `api`; omita quando a mudança for da raiz ou de ambos.
- **Descrição:** mensagens de commit sempre em inglês (título, corpo e rodapés); a descrição vai no imperativo, com inicial minúscula e sem ponto final (`feat(web): add Button component`).
- **Breaking change:** `!` antes dos dois-pontos e rodapé `BREAKING CHANGE:`.
- Um commit por mudança lógica; mudanças independentes em `web` e `api` ficam em commits separados.

## Particularidades

**As convenções de import diferem entre os apps:**

- `api` é ESM com `nodenext`: imports relativos terminam em `.js`, mesmo apontando para `.ts` (`./app.service.js`). `__dirname` não existe; use `import.meta.dirname`.
- `web` usa resolução `bundler`: imports mantêm a extensão real (`./App.tsx`). `verbatimModuleSyntax` exige `import type` para tipos, e `erasableSyntaxOnly` proíbe `enum`, `namespace` e parameter properties (que na `api` são usadas na injeção de dependência).

**Estilo:** a `api` usa Prettier (aspas simples, vírgula final, com ponto e vírgula); o código do `web` segue o estilo do template, sem ponto e vírgula e sem Prettier. O lint dos dois é oxlint, não ESLint; na `api` ele é type-aware e `no-floating-promises` é erro.

**Testes da api:** Vitest, não Jest (`vi.fn()`), com globals habilitados. Unitários ficam ao lado do código como `*.spec.ts`; e2e ficam em `apps/api/test/` como `*.e2e-spec.ts`, com config própria (`vitest.config.e2e.ts`).

**NestJS 12:** é provavelmente mais novo que o seu conhecimento. Antes de adicionar uma biblioteca à `api`, consulte `apps/api/AGENTS.md`, que lista os pacotes oficiais `@nestjs/*` por finalidade e aponta para a documentação. O `@nestjs/observe` citado ali não está instalado.

**Node:** o Nest CLI exige `^22.22.3`, `^24.15.0` ou `>=26`; versões um pouco anteriores só geram avisos de engine na instalação. O `jsdom` do `web` está fixado na 29 porque a 31 exige essas mesmas versões.
