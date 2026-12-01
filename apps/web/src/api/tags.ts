import { request } from './client.ts'
import type { Page } from './page.ts'

export type Tag = { name: string; postsCount: number }

/** As tags mais usadas, para sugerir buscas. */
export function listTags(limit: number): Promise<Page<Tag>> {
  return request(`/v1/tags?limit=${limit}`)
}
