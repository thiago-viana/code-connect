import type { Comment } from '../api/comments.ts'
import type { Post } from '../api/posts.ts'

// Simula a API substituindo o `fetch`. As chaves são "MÉTODO /caminho".
type Reply = { status?: number; body?: unknown }
type Handler = Reply | (() => Reply | Promise<Reply>)

export const ana = {
  id: '680a9728-57d9-42c3-a08f-bf134604f194',
  name: 'Ana',
  email: 'ana@example.com',
  createdAt: '2026-12-01T10:00:00.000Z',
}

export const token = {
  accessToken: 'token-de-teste',
  tokenType: 'Bearer',
  expiresIn: 3600,
}

export function mockApi(routes: Record<string, Handler>) {
  const fetchMock = vi.fn(async (url: string, init: RequestInit = {}) => {
    const key = `${init.method ?? 'GET'} ${new URL(url).pathname}`
    const handler = routes[key]
    if (!handler) throw new Error(`Chamada não simulada: ${key}`)

    const { status = 200, body } =
      typeof handler === 'function' ? await handler() : handler

    // O `Response` não aceita corpo no 204.
    const empty = status === 204 ? null : ''
    return new Response(body === undefined ? empty : JSON.stringify(body), {
      status,
    })
  })
  vi.stubGlobal('fetch', fetchMock)

  return fetchMock
}

export const post: Post = {
  id: '5eed0003-0000-4000-8000-000000000000',
  title: 'Kit de interface',
  description: 'Componentes prontos para um aplicativo.',
  code: 'const a = 1',
  tags: ['React', 'CSS'],
  author: { id: '5eed0001-0000-4000-8000-000000000000', name: 'Júlio' },
  likesCount: 3,
  sharesCount: 2,
  commentsCount: 1,
  likedByMe: false,
  createdAt: '2026-11-30T12:00:00.000Z',
  _links: {},
}

export const comment: Comment = {
  id: '5eed0004-0000-4000-8000-000000000000',
  postId: post.id,
  parentId: null,
  text: 'Muito bom!',
  author: { id: '5eed0001-0000-4000-8000-000000000001', name: 'Márcia' },
  repliesCount: 0,
  createdAt: '2026-11-30T13:00:00.000Z',
}

export function pageOf<Item>(items: Item[], { page = 1, total = 0 } = {}) {
  return { items, page, limit: 12, total: total || items.length }
}
