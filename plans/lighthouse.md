# Plano: correções do relatório do Lighthouse (`apps/web`)

## Context

Você rodou o Lighthouse 12.6 em `/login`, em modo desktop: **Acessibilidade 100, Boas práticas 100, SEO 83, Desempenho 59**. O objetivo é corrigir o que é problema do projeto e separar o que vem do ambiente do teste.

O teste rodou em `localhost:5173`, o servidor de **desenvolvimento**: código sem minificar, sem compressão e com as ferramentas do Vite. Por isso o 59 não representa o app publicado. O relatório também tem um erro de execução (`PROTOCOL_TIMEOUT`) e não cobre `/cadastro` nem mobile.

## 1. Análise

### Problemas reais (corrigir)

| Item | Evidência | Correção |
|---|---|---|
| `meta-description` (SEO, reprovado) | `index.html` não tem a tag | Adicionar |
| `robots-txt` (SEO, reprovado) | `/robots.txt` responde 200 com o HTML do app (18 erros) | Criar `public/robots.txt` |
| `modern-image-formats` | Banner de 327 KB em PNG | WebP: 28 KB (medido, qualidade 90) |
| `unsized-images` | Banner, `Github.png` e `Google.png` sem `width`/`height` | Declarar as dimensões |
| Prioridade do banner | Ele carrega com prioridade `Low`. É o provável LCP: a auditoria que confirmaria deu erro | `fetchPriority="high"` |

`meta-description` e `robots-txt` são as únicas reprovações de SEO; sem elas, a nota deve chegar a 100.

### Vem do ambiente do teste (não alterar código)

| Item | Motivo |
|---|---|
| `unminified-javascript` (4.150 KB), `unused-javascript` (890 KB), `total-byte-weight` (5,8 MB) | Código de desenvolvimento e extensão React DevTools. No build, o JS tem 268 KB (84 KB com gzip) |
| `uses-text-compression` (4.216 KB) | Depende da hospedagem. O `vite preview` não deve comprimir, então pode continuar aparecendo localmente |
| `bf-cache` | WebSocket do recarregamento automático do Vite, inexistente no build |
| `uses-responsive-images` (61 KB) | O banner tem 407×636 e é exibido em 407×636. Os 19% apontados são 1 − 0,9²: provável zoom de 90% no navegador |
| `PROTOCOL_TIMEOUT` e auditorias com `SyntheticEventsManager` | Falha do Lighthouse; provável relação com as medições do React em desenvolvimento. Confirmar no novo teste |
| FCP 2,8 s, LCP 5,1 s | Estimados sobre 5,9 MB de desenvolvimento. O FCP observado (2,6 s) veio bem depois do `load` (0,5 s), sem tarefa longa que explique: reavaliar no build |

### Informativos, sem efeito na nota

CSP, HSTS, COOP e proteção contra clickjacking são cabeçalhos do servidor. Ficam para quando houver hospedagem.

## 2. Implementação

1. **`index.html`:** `<meta name="description" content="Entre no Code Connect ou crie sua conta para compartilhar projetos e código com outras pessoas desenvolvedoras." />`. Texto único para as duas telas, para você ajustar se quiser.
2. **`public/robots.txt`:** `User-agent: *` e `Allow: /`.
3. **Banners em WebP:** converter os 6 com o `ffmpeg` já instalado (`libwebp`, qualidade 90), preservando dimensões e transparência (cantos). Trocar os PNGs em `public/banners/`; `material/` fica intacta.

   | | Desktop | Tablet | Mobile |
   |---|---|---|---|
   | Login | 327 → 28 KB | 266 → 27 KB | 149 → 17 KB |
   | Cadastro | 345 → 25 KB | 267 → 25 KB | 149 → 14 KB |

   Sem PNG de reserva: os navegadores que o Tailwind 4 exige já suportam WebP.
4. **`ResponsiveBanner`:** cada versão passa a ser `{ src, width, height }`. `width` e `height` vão no `<img>` e em cada `<source>`, porque as proporções mudam; `fetchPriority="high"` no `<img>`. As classes `h-auto max-w-full` continuam. Atualizar o tipo `Banner`, `LoginPage` e `RegisterPage`:

   | | Desktop | Tablet | Mobile |
   |---|---|---|---|
   | Login | 407×636 | 528×415 | 296×360 |
   | Cadastro | 407×683 | 482×415 | 296×360 |
5. **`SocialButton`:** `logo` passa a ser `{ src, width, height }`; `SocialLogin` informa 33×32 (Github) e 28×28 (Google).
6. **Testes:** atualizar `ResponsiveBanner`, `SocialButton` e `AuthTemplate` para os novos formatos, e verificar no `ResponsiveBanner` a URL e as dimensões de cada versão.
7. **`CLAUDE.md`:** imagens raster novas em WebP, com `width` e `height`; Lighthouse sempre sobre o build.
8. **Registro:** salvar este plano em `plans/lighthouse.md`, como os anteriores.

Fora do escopo: dividir o bundle por rota (as telas são pequenas perto do React), cabeçalhos de segurança, favicon, API e commit.

## 3. Verificação

1. `pnpm test`, `pnpm lint`, `pnpm build`, `pnpm test:a11y` (hoje: 41 unitários no web e 47 de acessibilidade).
2. Playwright, nas duas telas, em 1920, 768 e 360px: banner correto em cada faixa, tamanhos iguais aos atuais, sem imagens quebradas nem rolagem. Comparar banner novo e antigo visualmente, incluindo os cantos.
3. No `vite preview`: `/robots.txt` como `text/plain` e a meta description no HTML.
4. **Novo Lighthouse, feito por você**, porque minha execução foi bloqueada pelas permissões: `pnpm build:web && pnpm preview:web`, abrir http://localhost:4173/login em janela anônima (sem extensões), zoom em 100%, janela visível durante o teste. Repetir em `/cadastro`, nos modos desktop e mobile.

Esperado: Acessibilidade e Boas práticas em 100, SEO em 100. Não prometo um número para Desempenho antes de medir no build.
