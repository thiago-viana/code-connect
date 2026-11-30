# Plano: tela de login (`apps/web`)

## Context

O `web` ainda é o template do Vite. Vamos criar a tela de login da imagem de referência (`/home/thiago/Downloads/Group 2086.png`), com atomic design, Tailwind e um teste por componente, como exige o `CLAUDE.md`. O cadastro virá depois com o mesmo layout (mudam campos e banner), então a moldura da tela precisa ser reutilizável. O setup de Tailwind e testes está pendente e entra aqui.

Decisões: só interface (API intocada); React Router; responsivo com banners desktop, tablet e mobile. Fora do escopo: página de cadastro, recuperação de senha, OAuth e persistência do "Lembrar-me".

## 1. Setup

- **Dependências do `web`:** `react-router`, `@fontsource/prompt`; dev: `tailwindcss`, `@tailwindcss/vite`, `vitest`, `jsdom@^29`, `@testing-library/{react,dom,user-event,jest-dom}`. O jsdom fica na 29 porque a 31 exige Node `^24.15` (o local é 24.13).
- **`vite.config.ts`:** plugin do Tailwind e bloco `test` (jsdom, `globals: true` como na api, setup), usando `defineConfig` de `vitest/config`.
- **`src/test/setup.ts`:** importa `@testing-library/jest-dom/vitest`. Em `tsconfig.app.json`, adicionar `vitest/globals` a `types`.
- **Scripts:** `test` e `test:watch` no `web`; `test:web` e `test` (`pnpm -r test`) na raiz.
- **`src/index.css`:** substituir o conteúdo por `@import "tailwindcss"`, imports da fonte Prompt (400/600) e tokens em `@theme`.
- **`index.html`:** `lang="pt-BR"` e título "Code Connect".
- **Remover o scaffold sem uso:** `App.css`, `src/assets/*`, `public/icons.svg` (só o `App.tsx` do template os usa; confirmar com grep antes).

Tokens, medidos na imagem:

| Token | Valor | Uso |
|---|---|---|
| `graphite` | `#171d1f` | fundo, texto dos inputs |
| `petrol` | `#132e35` | texto do botão |
| `highlight` | `#81fe88` | botão, link de cadastro, check |
| `offwhite` | `#e1e1e1` | títulos e textos |
| `medium-gray` | `#888888` | inputs, "Lembrar-me", divisórias |

A fonte Prompt é inferência visual: confirmar contra a imagem na verificação.

## 2. Assets

- Usar `public/Google.png` e `public/Github.png` como estão.
- Renomear `public/IMG_1 - Desktop.png` para `public/banners/login-desktop.png` (espaços complicam `srcset`) e copiar de `material/Imagens Gerais/` as versões `IMG_1 - Tablet.png` e `IMG_1 - Mobile.png` como `login-tablet.png` e `login-mobile.png`. `material/` não é alterado.
- O logo já faz parte dos banners: não criar componente de logo.
- Ícones em SVG inline com `currentColor`: prancheta a partir de `material/Ícones/SVG/assignment.svg`; a seta é desenhada à mão, porque os `arrow_forward*.svg` de lá não são setas para a direita.

## 3. Componentes (`src/components/`)

Cada um em sua pasta, com `*.test.tsx` ao lado.

| Nível | Componente | Responsabilidade |
|---|---|---|
| atoms | `Input` | input estilizado, repassa props nativas e `aria-invalid` |
| atoms | `Label` | rótulo com `htmlFor` |
| atoms | `Checkbox` | checkbox nativo estilizado, com foco visível |
| atoms | `Button` | botão primário, `children` aceita ícone |
| atoms | `TextLink` | `Link` do React Router, variantes `underline` e `highlight` |
| atoms | `Icon` | ícones `arrow-right` e `clipboard`, `aria-hidden` |
| atoms | `Divider` | linhas com texto central |
| molecules | `FormField` | Label + Input + erro (`aria-describedby`) |
| molecules | `CheckboxField` | Checkbox + Label |
| molecules | `SocialButton` | logo + nome, `type="button"` |
| molecules | `AuthRedirect` | pergunta + link com ícone |
| molecules | `ResponsiveBanner` | `<picture>` com desktop, tablet e mobile |
| organisms | `LoginForm` | campos, validação e `onSubmit({ identifier, password, remember })` |
| organisms | `SocialLogin` | Divider + botões Github e Gmail, `onSelect(provider)` |
| templates | `AuthTemplate` | moldura da tela |
| pages | `LoginPage` | monta o login e define os handlers |

**Reuso no cadastro:** `AuthTemplate` recebe `banner`, `title`, `subtitle`, `children` (formulário) e `footer`, sem conhecer login. O cadastro será um `RegisterForm` novo e uma `RegisterPage` com os banners `IMG2_*`; `FormField`, `CheckboxField`, `SocialLogin` e `AuthRedirect` são reaproveitados.

**Comportamento:**
- `LoginForm` não controlado, lido com `FormData`; `noValidate` e mensagens próprias para campo vazio, com foco no primeiro inválido. Sem validação de formato, pois o campo aceita e-mail ou usuário. `autocomplete` `username` e `current-password`.
- `usuario123` e `******` são placeholders.
- `LoginPage` recebe `onSubmit` e `onSelect` sem efeito por enquanto: é o ponto de ligação com a API.

## 4. Rotas e layout

- `App.tsx`: `/` redireciona para `/login`, que renderiza `LoginPage`; `main.tsx` envolve com `BrowserRouter`. Os links apontam para `/cadastro` e `/esqueci-a-senha`, que só existirão depois; uma rota `*` redireciona para `/login` para não exibir tela em branco.
- Desktop (`lg`): duas colunas, banner de 407px e formulário de cerca de 318px, centralizadas. Abaixo disso, uma coluna com banner no topo (tablet a partir de `md`, mobile antes).
- O fundo arredondado da imagem é tratado como a borda do frame do Figma: a página inteira usa `graphite`.

## 5. Documentação

`CLAUDE.md`: remover a nota de setup pendente e a linha que diz que o `web` não tem test runner nem Tailwind; atualizar comandos (`test:web`, um teste só) e retirar a menção ao `App.css`. Nada será commitado sem pedido.

## Verificação

1. `pnpm test:web`, `pnpm lint:web`, `pnpm build:web`; e `pnpm test:api`, para confirmar que a api (Vitest 4) segue intacta com o `web` no Vitest 5.
2. `pnpm dev:web` e screenshots com o Chrome headless em 996×748, 768 e 375 px, comparando o desktop com a referência.
3. Pelos testes de `LoginPage`/`LoginForm`: envio vazio mostra erros e não chama `onSubmit`; envio válido passa os três valores; links e botões sociais acessíveis por role; `/` leva a `/login`.
4. Encerrar o servidor de teste.
