# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Visão geral

Monorepo com pnpm workspaces (`apps/*`), um único lockfile e um único repositório git, ambos na raiz:

- `apps/web`: React 19 + Vite, TypeScript 7 (porta 5173).
- `apps/api`: NestJS 12 sobre Express, TypeScript 6 (porta `PORT`, padrão 3000).

A `api` ainda é o scaffold do gerador; o `web` tem a tela de login, só de interface. Os apps não se comunicam: não há CORS na API, proxy no Vite nem pacote compartilhado.

## Comandos

Execute tudo a partir da raiz. Há scripts prontos no `package.json` (`dev`, `build` e `lint` para os dois apps; com sufixo `:web` ou `:api` para um só):

```bash
pnpm dev               # web e api em paralelo, em modo watch
pnpm build
pnpm lint
pnpm test              # testes unitários dos dois apps
pnpm test:web          # Vitest + Testing Library (jsdom)
pnpm test:api          # testes unitários (Vitest)
pnpm test:e2e:api      # testes e2e (Vitest + supertest)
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

**Tailwind:** estilize com classes utilitárias. Não crie CSS por componente nem use `style` inline, exceto para valores calculados em runtime. Cores, espaçamentos e fontes do projeto são tokens do tema, não valores arbitrários (`bg-[#123456]`) repetidos. Os tokens ficam no `@theme` de `src/index.css`. O `lg` foi redefinido para 56rem; as media queries do `ResponsiveBanner` repetem os valores de `md` e `lg`, então altere os dois juntos.

**Testes:** todo componente, em qualquer nível, precisa de um teste do seu uso essencial: o que renderiza com as props principais e a interação para a qual existe. Teste o comportamento visto pelo usuário (queries por role, label ou texto), sem snapshots nem asserções sobre classes do Tailwind. Componente sem teste não está pronto.

**Autenticação (telas):** `AuthTemplate` é a moldura compartilhada e não conhece login: recebe `banner`, `title`, `subtitle`, o formulário (`children`) e `footer`. O cadastro deve reaproveitá-lo com um novo organismo de formulário e uma nova página. Os handlers de `LoginPage` estão vazios, à espera da API. As rotas ficam em `src/App.tsx`; `/cadastro` e `/esqueci-a-senha` já têm links, mas ainda caem no redirecionamento para `/login`.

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

A rota `GET /` é exemplo do scaffold e não serve de referência.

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
