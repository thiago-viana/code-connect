import { apiUrl, request } from './client.ts'
import type { Page } from './page.ts'

export type Author = { id: string; name: string }

export type Post = {
  id: string
  title: string
  description: string
  code: string | null
  tags: string[]
  author: Author
  likesCount: number
  sharesCount: number
  commentsCount: number
  likedByMe: boolean
  createdAt: string
  _links: { image?: { href: string } }
}

export type PostSort = '-createdAt' | '-likes'

export type NewPost = {
  title: string
  description: string
  code: string | null
  tags: string[]
  imageId: string | null
}

type ListOptions = {
  terms: string[]
  sort: PostSort
  page: number
}

const postPath = (id: string) => `/v1/posts/${encodeURIComponent(id)}`

export function postImageUrl(post: Post) {
  const image = post._links.image
  return image ? apiUrl(image.href) : '/post-placeholder.webp'
}

export function listPosts(
  { terms, sort, page }: ListOptions,
  token?: string,
): Promise<Page<Post>> {
  const query = new URLSearchParams(terms.map((term) => ['q', term]))
  query.set('sort', sort)
  query.set('page', String(page))
  return request(`/v1/posts?${query}`, { token })
}

export function getPost(id: string, token?: string): Promise<Post> {
  return request(postPath(id), { token })
}

export function createPost(post: NewPost, token?: string): Promise<Post> {
  return request('/v1/posts', { method: 'POST', body: post, token })
}

export function likePost(
  id: string,
  token?: string,
): Promise<{ likesCount: number }> {
  return request(`${postPath(id)}/likes`, { method: 'POST', token })
}

export function unlikePost(id: string, token?: string): Promise<void> {
  return request(`${postPath(id)}/likes/me`, { method: 'DELETE', token })
}

export function sharePost(
  id: string,
  token?: string,
): Promise<{ sharesCount: number }> {
  return request(`${postPath(id)}/shares`, { method: 'POST', token })
}
