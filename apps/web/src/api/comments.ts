import { request } from './client.ts'
import type { Page } from './page.ts'
import type { Author } from './posts.ts'

export type Comment = {
  id: string
  postId: string
  parentId: string | null
  text: string
  author: Author
  repliesCount: number
  createdAt: string
}

export const REPLIES_LIMIT = 50

const commentsPath = (postId: string) =>
  `/v1/posts/${encodeURIComponent(postId)}/comments`

export function listComments(
  postId: string,
  page: number,
): Promise<Page<Comment>> {
  return request(`${commentsPath(postId)}?page=${page}`)
}

export function listReplies(
  postId: string,
  parentId: string,
  page: number,
): Promise<Page<Comment>> {
  const query = new URLSearchParams({
    parentId,
    page: String(page),
    limit: String(REPLIES_LIMIT),
  })
  return request(`${commentsPath(postId)}?${query}`)
}

export function createComment(
  postId: string,
  comment: { text: string; parentId: string | null },
  token?: string,
): Promise<Comment> {
  return request(commentsPath(postId), {
    method: 'POST',
    body: comment,
    token,
  })
}
