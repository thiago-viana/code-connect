# Plano: feed, detalhe e publicação de posts (`api` + `web`)

## Context

Hoje o app só tem login, cadastro e uma `HomePage` provisória. O objetivo é o feed do Figma (`155:3099`), o detalhe do post (`155:3194`) e a publicação (`155:3123`), com modelos, migrations, seed e busca full text no backend. Visitantes leem o feed; curtir, comentar e publicar exigem login.

**Suas decisões:** upload real em disco; respostas a comentários em um nível; autor pelo nome (sem username); compartilhar com contador no banco.

**Referências do design** (a cota do Figma MCP estourou no meio da leitura):

| Tela | O que tenho | Confiança |
|---|---|---|
| Feed desktop | Código de referência + `material/Feed.png` (1920×1795, o mesmo frame) | Alta |
| Detalhe e Publicar desktop | Código de referência + imagem | Alta |
| Menu tablet/mobile, logado e deslogado | Código de referência + imagem | Alta |
| Feed, Detalhe e Publicar em tablet/mobile | Só posições e tamanhos; `Feed.png` não os mostra | Média: as medidas são do Figma, o estilo vem do desktop |
| Menu desktop deslogado (`585:2641`) | Só o tamanho (177×868) | Baixa: deduzido do menu tablet/mobile deslogado (Feed, Sobre nós, Login; sem Perfil). **Manter "Publicar" para o visitante, levando ao login, é suposição minha** |

Logo, ícones e imagens estão em `material/`, exceto os ícones de upload, publicar e excluir, que usam os paths do Material Icons (a fonte do Figma). `Feed.png` é só referência: não entra no código nem em `public/`.

**Há muito trabalho não commitado na árvore** (inclusive a API de auth). Não vou fazer commit nem desfazer nada disso.

## 1. Interpretações do design (avise se discordar)

| Ponto | O que farei |
|---|---|
| Chips da busca ("Front-end ×", "React") | Cada busca enviada vira um chip ativo com ×; as sem × são sugestões (tags mais usadas). Todos são termos de full text, combinados com E. "Limpar tudo" remove todos |
| Duas abas "Recentes" | "Recentes" (`-createdAt`) e "Populares" (`-likes`) |
| Tags dos cards, invisíveis no Figma (texto e fundo `#171d1f`) | Visíveis, no estilo da tag clara (`#bcbcbc`) |
| Detalhe mostra "Código", mas Publicar não tem o campo | Campo opcional "Código" no formulário |
| Detalhe não tem campo para comentar | Formulário em caixa `dark-gray` acima da lista. Dentro do painel `#888`, rótulo, erro e foco verde não atingem o contraste AA |
| Perfil e Sobre nós | Links como no Figma (Perfil só logado); as telas não existem, então caem em `/`, como "Esqueci a senha" hoje |
| Busca nos frames tablet/mobile de detalhe e publicar | No detalhe, só abaixo de `lg`, levando a `/?q=`; em publicar, omitida |
| Visitante clica em curtir ou responder | Vai ao login e volta à página de origem |
| Paginação (não existe no Figma) | Botão "Carregar mais" |

## 2. Backend

### Modelo e migrations
Nova pasta `src/posts/` (mais `src/images/`), no padrão de `src/users/` (entidade com `type` explícito, repositório, `*.schemas.ts` Zod, `*.response.ts`).

| Tabela | Colunas principais |
|---|---|
| `images` | `id`, `owner_id`, `key`, `content_type`, `size`, `created_at` |
| `posts` | `id`, `author_id`, `title`, `description`, `code?`, `tags text[]`, `image_id?` (único), `created_at`, `search_vector` |
| `post_likes` | PK (`post_id`, `user_id`), `created_at` |
| `post_shares` | `id`, `post_id`, `user_id?`, `created_at` |
| `comments` | `id`, `post_id`, `author_id`, `parent_id?`, `text`, `created_at` |

FKs com `ON DELETE CASCADE` (`user_id` de shares e `image_id`: `SET NULL`), com índices nas FKs e em `posts(created_at, id)`. Duas migrations: `CreatePosts` (tabelas) e `AddPostsSearch` (busca). Registrar em `database.options.ts`, nas `entities` de `data-source.ts` e em `test/database.ts`, onde `clear()` vira `TRUNCATE ... CASCADE`, porque falha com FKs.

**Contagens** por subconsulta, sem contadores duplicados. Autor, contagens e `likedByMe` vêm na mesma consulta (sem N+1).

### Full text search
- Configuração `portuguese_unaccent` (extensão `unaccent` + stemming português): "botao" encontra "botões". `unaccent` é extensão confiável, então o dono do banco a cria sem superusuário.
- `search_vector` é coluna gerada, por função SQL `IMMUTABLE`: título peso A, tags B, descrição C, código D (config `simple`). Índice GIN.
- Consulta com `websearch_to_tsquery`, sempre parametrizada; termos repetidos (`?q=react&q=botão`) combinados com `&&`.
- Na entidade, `search_vector` é `select: false` e o índice GIN usa `synchronize: false`, para `db:generate` não tentar removê-los. Se a coluna gerada do TypeORM atrapalhar, uso trigger.

### Endpoints (`/v1`)

| Rota | Acesso | Notas |
|---|---|---|
| `GET /posts?q&sort&page&limit` | opcional | `sort`: `-createdAt` ou `-likes`, com desempate por `id`; `limit` até 50 |
| `POST /posts` | login | `title`, `description`, `code?`, `tags` (até 5, sem repetição), `imageId?` própria e ainda não usada (senão `422`) |
| `GET /posts/:postId` | opcional | id inválido ou inexistente: `404` |
| `POST /posts/:postId/likes` | login | `201`; `409` se já curtiu |
| `GET` e `DELETE /posts/:postId/likes/me` | login | `DELETE` idempotente, `204` |
| `POST /posts/:postId/shares` | opcional | `201`; visitantes também contam |
| `GET /posts/:postId/comments?parentId&page&limit` | público | sem `parentId`, só os de primeiro nível, com `replyCount` |
| `POST /posts/:postId/comments` | login | `text`, `parentId?`; `422` se o pai é resposta ou de outro post |
| `GET /comments/:commentId` | público | destino do `Location` |
| `GET /tags?page&limit` | público | tags por número de posts, sem distinguir maiúsculas |
| `POST /images` | login | multipart; JPEG, PNG ou WebP até 5 MB |
| `GET /images/:imageId` | público | cache longo (`immutable`) |

- Acesso opcional: `@Authenticate({ optional: true })` de `@nestjs/authentication` + `@ApiSecurity({})`. Token inválido ainda dá `401`. Posts com `Cache-Control: private, no-cache` e `Vary: Authorization`.
- Coleções: `src/common/pagination.ts` (schema de `page`/`limit`, resposta `{ items, page, limit, total, _links }`).
- Autor público: `{ id, name }`, via `toAuthorResponse`; **nunca o email**.
- Imagens: `@nestjs/storage` (pacote oficial; fixado, está em 0.x) com `LocalDisk`, `uploadToDisk` (tipo por magic bytes, limite antes de gravar) e `serveFile`. Pasta em `STORAGE_DIR` (novo em `env.ts`, padrão `apps/api/storage`, no `.gitignore`). Exige Nest `^12.1`: atualizo os pacotes `@nestjs/*` se o instalado for menor.
- CORS: incluir `DELETE` em `app.setup.ts`.

### Seed
`src/database/seed.ts` e script `pnpm db:seed` (build + `node dist/database/seed.js`): 6 usuários, ~24 posts em português com tags e código, curtidas, comentários com respostas e compartilhamentos. Ids fixos e `ON CONFLICT DO NOTHING`, numa transação: repetir não duplica nem apaga seus dados. Recusa `NODE_ENV=production`. Usuários do seed têm senha conhecida, documentada. As 9 ilustrações de `material/Imagens Gerais/*.jpg` vão em WebP (ffmpeg) para `apps/api/seed/images/`, versionadas.

## 3. Frontend

### Base
- `api/client.ts`: `DELETE`, `FormData`, query string e `204` sem corpo.
- `api/posts.ts`, `comments.ts`, `images.ts`, `tags.ts`: funções tipadas.
- `AuthProvider`: guarda o token na sessão (hoje só no storage, que pode estar bloqueado) e expõe `withToken(call)`: com `401`, encerra a sessão; nas leituras, repete como visitante.
- `RequireAuth` manda `state.from`; `GuestOnly` volta a ele (só por `state`, sem open redirect).
- Rotas: `/` (pública, `FeedPage`), `/posts/:postId` (pública), `/publicar` (`RequireAuth`). `HomePage` é removida. Páginas públicas esperam a sessão sair de `loading`; em `error`, leem como visitante e mostram "Tentar novamente".
- Tokens novos em `index.css`: `light-gray` `#bcbcbc`, sombra `editor`, `font-mono` (`@fontsource/roboto-mono`). Assets em `public/`: `logo.svg`, `post-placeholder.webp`.

### Componentes

| Nível | Reaproveitados | Novos |
|---|---|---|
| atoms | `Button` (variantes `outline`, `neutral`), `Input`, `Label`, `TextLink`, `Icon` (novos ícones e `lg`) | `Textarea`, `Tag`, `Avatar`, `TextButton` |
| molecules | `FormField` (aceita `multiline`), `FormAlert` | `SearchField`, `NavItem`, `TabList`, `PostAction`, `AuthorBadge`, `CodeBlock`, `ImageField`, `TagsField` |
| organisms | `SessionStatus` | `SideMenu`, `FeedFilters`, `PostCard` (variantes `feed` e `details`), `PostList`, `CommentItem`, `CommentList`, `CommentForm`, `PostForm` |
| templates | — | `AppTemplate` (menu + conteúdo), usado por feed, detalhe e publicar |
| pages | — | `FeedPage`, `PostPage`, `PublishPage` |

- **`AppTemplate` é o layout compartilhado** (1200px: menu de 177 + conteúdo de 996). O mesmo `PostCard` serve feed e detalhe.
- **`SideMenu`**: um só DOM. Em `lg`, coluna lateral; abaixo, logo + Publicar no topo e navegação fixa na base (que deixa de ser fixa em telas baixas, para não cobrir o foco). Último item: **Login** (link) ou **Sair** (botão), conforme a sessão. Visitante em Publicar vai ao login e volta.
- **Medidas do feed** (desktop de `Feed.png` e do código; tablet e mobile dos metadados):

  | | Desktop | Tablet (768) | Mobile (360) |
  |---|---|---|---|
  | Margem lateral / topo | conteúdo de 1200 centralizado / 56 | 60 / 40 | 16 / 56 |
  | Cabeçalho | menu lateral de 177, até o fim da página | logo à esquerda, Publicar à direita | logo e Publicar (80 abaixo), centralizados |
  | Busca (altura) | 49 | 49 | 40 |
  | Filtros | chips e "Limpar tudo" na mesma linha; vão de 24 | igual | chips com vão de 8; "Limpar tudo" centralizado embaixo |
  | Vão entre blocos | 56 (abas → cards: 32) | 64 | 48 |
  | Cards | 2 colunas de 486, vão de 24; altura mínima 490 | 1 coluna de 648; 490 | 1 coluna de 328; 536 |
  | Navegação | no menu lateral | base, 169 de altura, 60 de recuo | base, 117, 16 de recuo |

  Item ativo do menu em branco, demais em `medium-gray`. Moldura da imagem: faixa `medium-gray` de 240 de altura, 24 de recuo, imagem com raio 8 e sombra. Rodapé do card alinhado à base, para cards da mesma linha ficarem iguais. `@julio` e a foto são dados do mock: entram o nome e um `Avatar` com a inicial.
- **Feed**: busca, aba e termos na URL (`/?q=react&sort=-likes`), para voltar e compartilhar. Grade de 2 colunas só em `lg` (tablet e mobile têm 1). Respostas atrasadas são descartadas; há estados de carregando, vazio e erro.
- **Curtir**: otimista, com reversão na falha; `aria-pressed`. `409` ao curtir conta como sucesso.
- **Compartilhar**: Web Share ou copiar link; só conta se concluir. Aviso por `role="status"`.
- **Formulários** com `useValidatedForm` (foco no primeiro erro também em `textarea`); `name` igual ao da API.
- Conteúdo do usuário sempre como texto, sem `dangerouslySetInnerHTML`.

## 4. Testes

- **API:** unitários de repositórios e schemas; e2e em `test/posts.e2e-spec.ts` e `images.e2e-spec.ts`: permissões de visitante, paginação, ordenação, busca (acento, plural, vários termos, caracteres especiais), curtida dupla, respostas inválidas, upload falso/grande demais, email nunca exposto. Storage em `InMemoryDisk`.
- **Web:** um teste por componente novo ou alterado, api e `AuthProvider`; `App.test` para visitante no feed, login e volta, sair, publicar, curtir e comentar. Os testes atuais que esperam `/` privado e "Olá, Ana!" serão atualizados.
- **A11y:** Feed, Detalhe e Publicar em `a11y/pages.ts` (a rota Início sai); `helpers.ts` e seletores passam a cobrir `textarea`.

## 5. Documentação

`CLAUDE.md` (endpoints, seed, storage, busca, acesso opcional, rotas, `AppTemplate`), `.env.example` e cópia deste plano em `plans/feed-de-posts.md`.

## Ordem

1. API: entidades, migrations, busca → endpoints → imagens → seed → e2e.
2. Web: cliente e sessão → átomos e moléculas → `AppTemplate` e feed → detalhe → publicar.
3. A11y, documentação e verificação.

## Verificação

1. `pnpm db:up`; migrations aplicadas num banco limpo, `db:revert` e reaplicação; `db:generate` sem diferenças pendentes.
2. `pnpm db:seed` duas vezes: mesmas contagens.
3. `curl`: feed sem token, `POST` sem token (`401`), busca por "botao" e "botões".
4. `EXPLAIN` da busca usa o índice GIN (com volume suficiente).
5. `pnpm lint`, `pnpm build`, `pnpm test`, `pnpm test:e2e:api`, `pnpm test:a11y`.
6. No Chrome, com `pnpm dev`, em 1920, 768 e 360px: visitante, login, curtir, comentar, responder, publicar com imagem, sair. Feed em 1920px comparado com `material/Feed.png`; detalhe e publicar, com os frames desktop. Tablet e mobile conferidos pelas medidas da tabela, sem comparação visual com o Figma.

Fora do escopo: editar ou excluir posts e comentários, telas Perfil e Sobre nós, throttling, limpeza de imagens órfãs, remoção de metadados EXIF, commit.

## Desvios do plano, durante a implementação

- **Busca:** o stemmer em português não casa "botao" com "botões", nem "acessivel" com "acessíveis". A normalização (`search_normalize`) trata `ões`/`ães` e `ais`/`eis`/`uis`; não há config `portuguese_unaccent`. O código também usa a config `portuguese` (e não `simple`), com os símbolos trocados por espaços.
- **Descrição no feed:** é um resumo de 160 caracteres cortado no texto, e não `line-clamp`, para não perder conteúdo com a fonte ampliada (WCAG 1.4.4).
- **Campo de busca:** o `input` é a caixa inteira, com borda `medium-gray` (o Figma não tem borda), para o contraste do componente e o foco visível.
- **Nome dos botões de ação:** rótulo `sr-only` + número visível, em vez de `aria-label` (WCAG 2.5.3).
- **Testes de acessibilidade:** os auxiliares passaram a contar só controles visíveis, incluir `textarea` e `tabindex="0"`, ignorar texto só para leitores de tela no teste de recorte e medir o foco do campo de arquivo no rótulo que o exibe.
