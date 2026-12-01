import type { Page } from '@playwright/test'

export type State = 'inicial' | 'com erros de validação' | 'erro do servidor'

type Screen = {
  name: string
  path: string
  /** O `h1` que indica que a tela terminou de carregar. */
  heading: RegExp
  /** O que o título da página deve conter; padrão: o nome da tela. */
  title?: string
  states: State[]
  /** Exige um token guardado. */
  session?: boolean
  submit?: string
  fields: { label: string; autocomplete: string; value: string }[]
}

const formStates: State[] = [
  'inicial',
  'com erros de validação',
  'erro do servidor',
]

const postId = '5eed0003-0000-4000-8000-000000000000'
// Sem espaços e longo, para estressar o layout.
const postTitle = 'Hook-para-atrasar-buscas-sem-espaços-e-com-um-título-bem-longo'

// Toda tela nova deve entrar nesta lista.
export const screens: Screen[] = [
  {
    name: 'Login',
    path: '/login',
    heading: /^Login$/,
    states: formStates,
    submit: 'Login',
    fields: [
      { label: 'Email', autocomplete: 'username', value: 'ana@example.com' },
      { label: 'Senha', autocomplete: 'current-password', value: 'segredo12' },
    ],
  },
  {
    name: 'Cadastro',
    path: '/cadastro',
    heading: /^Cadastro$/,
    states: formStates,
    submit: 'Cadastrar',
    fields: [
      { label: 'Nome', autocomplete: 'name', value: 'Ana' },
      { label: 'Email', autocomplete: 'email', value: 'ana@example.com' },
      { label: 'Senha', autocomplete: 'new-password', value: 'segredo12' },
    ],
  },
  {
    name: 'Feed',
    path: '/',
    heading: /^Feed$/,
    states: ['inicial'],
    fields: [],
  },
  {
    name: 'Feed, logado',
    title: 'Feed',
    path: '/',
    heading: /^Feed$/,
    states: ['inicial'],
    session: true,
    fields: [],
  },
  {
    name: 'Post',
    title: postTitle,
    path: `/posts/${postId}`,
    heading: new RegExp(`^${postTitle}`),
    states: ['inicial'],
    fields: [],
  },
  {
    name: 'Post, logado',
    title: postTitle,
    path: `/posts/${postId}`,
    heading: new RegExp(`^${postTitle}`),
    states: ['inicial'],
    session: true,
    fields: [],
  },
  {
    name: 'Publicar',
    path: '/publicar',
    heading: /^Novo projeto$/,
    states: formStates,
    session: true,
    submit: 'Publicar',
    fields: [
      { label: 'Nome do projeto', autocomplete: 'off', value: 'Meu projeto' },
      { label: 'Descrição', autocomplete: 'off', value: 'Sobre o projeto' },
    ],
  },
]

const author = { id: 'a1', name: 'Maximiliana Albuquerque Nascimento' }
const post = {
  id: postId,
  title: postTitle,
  description: 'Um hook pequeno que evita uma requisição a cada tecla.',
  code: 'function useDebounce(value, delay = 300) {\n  return value\n}',
  tags: ['React', 'JavaScript'],
  author,
  likesCount: 3,
  sharesCount: 2,
  commentsCount: 2,
  likedByMe: false,
  createdAt: '2026-11-30T12:00:00.000Z',
  _links: {},
}
const comment = {
  id: 'c1',
  postId,
  parentId: null,
  text: 'Achei muito bom seu código, parabéns!',
  author: { id: 'a2', name: 'Marcela.Lins.de.Albuquerque' },
  repliesCount: 1,
  createdAt: '2026-11-30T13:00:00.000Z',
}
const page = <Item>(items: Item[]) => ({
  items,
  page: 1,
  limit: 12,
  total: items.length,
})

// Os testes não usam a API real.
const replies: Record<string, { status: number; body: object }> = {
  'GET /v1/users/me': {
    status: 200,
    body: {
      id: '680a9728-57d9-42c3-a08f-bf134604f194',
      name: 'Maximiliana Albuquerque',
      email: 'maximiliana.albuquerque.nascimento@exemplo.com.br',
      createdAt: '2026-12-01T10:00:00.000Z',
    },
  },
  'GET /v1/posts': { status: 200, body: page([post]) },
  'GET /v1/tags': {
    status: 200,
    body: page([{ name: 'React', postsCount: 1 }]),
  },
  [`GET /v1/posts/${postId}`]: { status: 200, body: post },
  [`GET /v1/posts/${postId}/comments`]: { status: 200, body: page([comment]) },
  'POST /v1/posts': { status: 500, body: {} },
  'POST /v1/tokens': {
    status: 401,
    body: { message: 'Email ou senha inválidos.' },
  },
  'POST /v1/users': { status: 500, body: {} },
}

async function mockApi(page: Page) {
  await page.route('**/v1/**', async (route) => {
    const { pathname } = new URL(route.request().url())
    const reply = replies[`${route.request().method()} ${pathname}`]
    if (!reply) return route.abort()

    await route.fulfill({
      status: reply.status,
      headers: { 'Access-Control-Allow-Origin': '*' },
      contentType: 'application/json',
      body: JSON.stringify(reply.body),
    })
  })
}

export async function open(page: Page, screen: Screen, state: State = 'inicial') {
  await mockApi(page)
  if (screen.session) {
    await page.addInitScript(() =>
      sessionStorage.setItem('code-connect.token', 'token-de-teste'),
    )
  }

  await page.goto(screen.path)
  await page.getByRole('heading', { level: 1, name: screen.heading }).waitFor()
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(Array.from(document.images, (image) => image.decode()))
  })

  if (state === 'inicial') return

  if (state === 'erro do servidor') {
    for (const { label, value } of screen.fields) {
      await page.getByLabel(label, { exact: true }).fill(value)
    }
  }

  await page.getByRole('button', { name: screen.submit, exact: true }).click()
  await page
    .locator(
      state === 'erro do servidor' ? '[role="alert"]' : '[aria-invalid="true"]',
    )
    .first()
    .waitFor()
}
