# Plano: tela de cadastro e alinhamento do login com o Figma (`apps/web`)

## Context

Criar a tela de cadastro do Figma reaproveitando o login. A leitura do Figma mostrou que o login diverge do design na moldura compartilhada (sem cartão, fundo `#00090E` e símbolos) e em detalhes internos, porque foi feito a partir de uma imagem só do cartão. Corrigir a moldura serve às duas telas.

Decisões: alinhar as duas telas ao Figma; só interface (API intocada); nome, email e senha obrigatórios, email em formato válido, senha com 8 caracteres ou mais. Fora do escopo: recuperação de senha, OAuth, persistência do "Lembrar-me", commit.

Figma (arquivo `kfnYMNkGBBUIjSxzFnocbZ`):

| | Desktop (1920×1300) | Tablet (768×1356) | Mobile (360×1295) |
|---|---|---|---|
| Cadastro | `155:3469` | `155:3344` | `155:3220` |
| Login | `155:3785` | `155:3661` | `155:3537` |

## 1. Reuso

| Situação | Componentes |
|---|---|
| Sem mudança | `FormField`, `CheckboxField`, `Label` (só token), `TextLink` (só token) |
| Ajuste visual que vale para as duas telas | `AuthTemplate`, `SocialLogin`, `SocialButton`, `Divider`, `Input`, `Button`, `Checkbox`, `ResponsiveBanner` |
| Nova opção | `AuthRedirect` (`layout`), `Icon` (`login` e `size`), `AuthTemplate` (`density`) |
| Refatorado | `LoginForm`, para usar o hook compartilhado |
| Novo | `BackgroundSymbols`, `RegisterForm`, `RegisterPage`, `useValidatedForm` |

Todo componente novo e toda opção nova recebem teste, conforme o `CLAUDE.md`.

## 2. Tokens e assets

`src/index.css`, com os nomes do Figma:
- **Cores:** `graphite` passa a ser `#00090e` (Grafite, fundo da página); `#171d1f` (Cinza Escuro) vira `dark-gray`. Trocar o uso em `Input`.
- **Tipografia:** `caption` 12.5px, `body` 15px, `paragraph` 18px (no lugar de `text-lg`, cuja altura de linha difere), `subtitle` 22px, `heading` 26px, `title` 31px. Altura de linha 1.5.
- **Breakpoint:** remover o `lg` de 56rem e voltar aos 64rem do Tailwind. Aquele valor existia porque o frame de 996px foi lido como viewport; o cartão de 996px só cabe a partir de 1024px. Atualizar as media queries do `ResponsiveBanner`.

Assets em `public/`:
- `banners/register-{desktop,tablet,mobile}.png`, copiados de `material/Imagens Gerais/IMG2_*` (já incluem o logo).
- `symbol.svg`, copiado de `material/Imagens Gerais/Símbolo.svg` (já traz opacidade de 30%).
- `check.svg`, baixado do Figma (URLs expiram em 7 dias; se preciso, chamar `get_design_context` de novo), no lugar do check desenhado à mão.

`material/` não é alterado.

## 3. Moldura compartilhada

- **`atoms/BackgroundSymbols`:** dois `symbol.svg` decorativos (`alt=""`), atrás do conteúdo e sem gerar rolagem.

  | | Superior esquerdo | Inferior direito | Largura |
  |---|---|---|---|
  | Desktop | 142px da esquerda, -7px do topo | 142px da direita, base 0 | 407px |
  | Tablet | canto | direita 0, base 56px | 288px |
  | Mobile | canto | canto | 76px |

- **`AuthTemplate`:** cartão `dark-gray`, borda `graphite`, centralizado.

  | | Desktop | Tablet | Mobile |
  |---|---|---|---|
  | Cartão | 996px, raio 32, 56×78 | até 648px, raio 32, 56×60 | margem 16, raio 16, 32×16 |
  | Layout | colunas 407 e 410 (esta com 32 de recuo) | empilhado, vão 32, recuo 24 | empilhado, vão 32 |
  | Título | 31px | 26px | 26px |

- **`density`:** `comfortable` (login: 40px entre cabeçalho e formulário; em desktop, cabeçalho e formulário com 318px centralizados) e `compact` (cadastro: 32px, largura total de 346px). O rodapé usa a largura total nos dois casos. Substitui o `-mx-3.5` do `SocialLogin`.

## 4. Ajustes internos (as duas telas)

- `SocialLogin`: vão de 24px entre ícones; `SocialButton` usa os PNGs no tamanho natural (33×32 e 28×28). `Divider`: linhas ocupam o espaço restante.
- `Input`: `py-2` no lugar da altura fixa; erro com anel interno, para não deslocar o layout. Manter o contorno verde de foco visível junto com o erro.
- `Button`: `py-3` no lugar da altura fixa, seta de 18px.
- `AuthRedirect`: `layout="stacked"` (login, centralizado, pergunta 15px) e `layout="inline"` (cadastro, 18px, à esquerda, em linha; empilha no mobile). Ícone de 24px.
- `Icon`: novo `login`, a partir de `material/Ícones/SVG/login.svg`; `size` `sm` (18px) e `md` (24px). Ajustar os `viewBox` para uma caixa de 24.
- Espaçamentos: 32px entre formulário, botão e divisória; 24px até o redirecionamento.

## 5. Cadastro

- **`src/hooks/useValidatedForm.ts`:** extrai do `LoginForm` a leitura do `FormData`, os erros e o foco no primeiro campo inválido. Recebe `validate` e `onValid`. O comportamento do login não muda, e os testes atuais dele servem de garantia.
- **`organisms/RegisterForm`:** `onSubmit({ name, email, password, remember })`.

  | Campo | Placeholder | `autocomplete` | Erros |
  |---|---|---|---|
  | Nome | Nome completo | `name` | Informe seu nome. |
  | Email | Digite seu email | `email` | Informe seu email. / Informe um email válido. |
  | Senha | ****** | `new-password` | Informe sua senha. / A senha deve ter pelo menos 8 caracteres. |

  Nome e email são aparados; a senha não. "Lembrar-me" vem marcado, como no design. Botão "Cadastrar" com seta.
- **`pages/RegisterPage`:** título "Cadastro", subtítulo "Olá! Preencha seus dados.", `SocialLogin` e `AuthRedirect` ("Já tem conta?" / "Faça seu login!", para `/login`). Handlers vazios, à espera da API.
- **`App.tsx`:** rota `/cadastro`. O link do login já aponta para ela.

## 6. Documentação

`CLAUDE.md`: nova rota, `useValidatedForm`, `density`, novos nomes de tokens; remover a nota do `lg` de 56rem e a de que o cadastro não existe. Salvar este plano em `plans/tela-de-cadastro.md`.

## Verificação

1. `pnpm test`, `pnpm lint`, `pnpm build`.
2. Testes: cada erro de validação, foco no primeiro inválido, envio válido, navegação login ↔ cadastro, rota desconhecida ainda leva a `/login`.
3. Chrome headless nas duas telas em 1920×1300, 768×1356 e 360×1295, lado a lado com as capturas do Figma; medir cartão, colunas, campos e botão. Também 320, 1023 e 1024px, para checar rolagem horizontal e troca de layout.
4. Conferir banner certo em cada faixa, ausência de imagens quebradas e de erros no console, ordem do Tab e foco visível com erro. Encerrar o servidor de teste pelo processo iniciado, sem `pkill` amplo.
