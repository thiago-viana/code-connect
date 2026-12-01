# Plano: integração do front com a API

## Context

As telas de login e cadastro têm handlers vazios, e a API já tem cadastro, login JWT e usuário logado. O objetivo é ligar as duas pontas, para testar o fluxo completo no navegador.

Decisões suas: tela provisória após o login (`/`, com `/v1/users/me` e Sair); login automático após o cadastro; rótulo do login passa de "Email ou usuário" para "Email".

## 1. Decisões técnicas

| Tema | Escolha |
|---|---|
| HTTP | **`fetch`**, num único cliente (`src/api/client.ts`). Nativo, sem dependência nova; são 3 chamadas. Nenhum outro arquivo chama `fetch` |
| Acesso entre origens | **CORS na API**: `CORS_ORIGINS`, padrão `http://localhost:5173` e `http://localhost:4173`. Só `GET`/`POST`, cabeçalhos `Authorization` e `Content-Type`, sem cookies |
| URL da API | `VITE_API_URL`, padrão `http://localhost:3000`; `apps/web/.env.example` |
| Token | "Lembrar-me" marcado: `localStorage`; desmarcado: `sessionStorage` |

Risco aceito: um token acessível por JavaScript pode ser lido se houver XSS. Cookie `HttpOnly` exigiria mudar a API (sessão e CSRF).

## 2. API

`app.setup.ts` ativa o CORS com a lista de `config/env.ts` (validada como URLs); `.env.example` documenta. E2E: preflight de origem permitida e de origem negada.

## 3. Front: base

- `src/api/client.ts`: base URL, JSON, `Bearer`, tempo limite de 10 s. Falhas viram `ApiError`: `status`, `message` e `fieldErrors` (a API manda `"campo: mensagem"` no `400`). Rede e tempo limite viram `status: 0`, "Não foi possível conectar ao servidor. Tente novamente.".
- `src/api/auth.ts`: `createUser`, `createToken`, `getCurrentUser`, com tipos.
- `src/auth/`: `tokenStorage` (tolera armazenamento bloqueado), `AuthContext`, `AuthProvider`, `useAuth`.
  - Estados: `loading`, `authenticated`, `anonymous`, `error`.
  - Ao abrir com token, chama `/me`: `401` apaga o token; falha de rede **não** desloga, mostra erro com "Tentar novamente".
  - `logout` apaga o token nos dois armazenamentos. Não há rota de logout: o JWT vale até expirar (1 h).
- `RequireAuth` e `GuestOnly` em `src/auth/`: `/` exige login; quem já entrou e abre `/login` ou `/cadastro` vai para `/`. Rota desconhecida vai para `/`.

## 4. Front: telas

- **`useValidatedForm`:** `onValid` passa a poder ser assíncrono e devolver erros. Expõe `pending` e `formError`; erro de campo vindo do servidor recebe foco, como os locais. Bloqueia duplo envio.
- **`Button`:** em envio, usa `aria-disabled` (mantém o foco) e texto "Entrando…" / "Cadastrando…".
- **`FormAlert`** (novo, molécula): `role="alert"`, para erro geral.
- **`LoginForm`:** `identifier` vira `email`; `type="email"`, `autoComplete="username"`, valida formato. `401` aparece como alerta geral.
- **`RegisterForm`:** `409` aparece no campo Email; senha com máximo de 128, como na API. Se o cadastro funcionar e o login automático falhar, vai para `/login` com "Conta criada. Faça seu login.".
- **`HomePage`** (nova) + `templates/CardTemplate`, reaproveitando `BackgroundSymbols` e os tokens: título, nome, email, botão Sair. Provisória, marcada como tal no código. `useDocumentTitle('Início')`.
- Continuam sem ação, por falta de API: Github, Gmail e "Esqueci a senha".

Validação de email compartilhada em `src/lib/email.ts` (hoje só no `RegisterForm`).

## 5. Testes

- **Unitários:** cliente HTTP (sucesso, `400`, `401`, `409`, `5xx` sem corpo JSON, rede, tempo limite); `tokenStorage`; `AuthProvider`; guards; `useValidatedForm` assíncrono; todos os componentes novos e alterados. `fetch` simulado com `vi.stubGlobal`.
- **Integração no `App.test`:** cadastro → início; login → início → sair; credenciais erradas; email duplicado; recarregar com token salvo; token expirado.
- **Acessibilidade:** `HomePage` entra em `a11y/pages.ts` (respostas simuladas); novo estado "erro do servidor" no login e no cadastro.
- **API:** e2e de CORS.

## 6. Documentação

`CLAUDE.md`: cliente HTTP único com `fetch`, `VITE_API_URL`, `CORS_ORIGINS`, autenticação no front, guards de rota; remover "handlers vazios" e "os apps não se comunicam". Plano em `plans/integracao-front-api.md`.

Fora do escopo: refresh token, login social, recuperação de senha, throttler, tela real pós-login, commit.

## Verificação

1. `pnpm lint`, `pnpm build`, `pnpm test`, `pnpm test:e2e:api`, `pnpm test:a11y`; Prettier na API.
2. **Fluxo real no Chrome** (front, API e Postgres, em portas próprias e no banco `code_connect_test`): cadastro com login automático, recarregar a página, sair, login, senha errada, email duplicado, "Lembrar-me" marcado e desmarcado, API fora do ar, duplo clique no envio (um só usuário criado), sem erros inesperados no console.
3. Conferir que a senha nunca vai na URL nem no armazenamento do navegador.
4. **Ao final, deixar os dois no ar** para seu teste: banco, API em `:3000` e front em `:5173` (já rodam em modo watch; reiniciar o que for preciso), conferindo CORS real entre eles.
