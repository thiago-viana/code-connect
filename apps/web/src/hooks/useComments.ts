import { useState } from 'react'
import {
  createComment,
  listComments,
  listReplies,
  type Comment,
} from '../api/comments.ts'
import { ApiError } from '../api/client.ts'
import { useAuth } from '../auth/useAuth.ts'
import { errorMessage, usePagedList } from './usePagedList.ts'
import { useRequireLogin } from './useRequireLogin.ts'

export type Thread = {
  expanded: boolean
  status: 'loading' | 'ready' | 'error'
  replies: Comment[]
  /** A última página carregada. */
  page: number
  hasMore: boolean
  error?: string
}

const emptyThread: Thread = {
  expanded: false,
  status: 'ready',
  replies: [],
  page: 0,
  hasMore: false,
}

const merge = (current: Comment[], added: Comment[]) => {
  const known = new Set(current.map(({ id }) => id))
  return [...current, ...added.filter(({ id }) => !known.has(id))].sort(
    (a, b) => a.createdAt.localeCompare(b.createdAt),
  )
}

/** Os comentários de um post e as respostas abertas. */
export function useComments(postId: string, onCreated: () => void) {
  const { withToken } = useAuth()
  const requireLogin = useRequireLogin()
  const [threads, setThreads] = useState<Record<string, Thread>>({})
  const list = usePagedList<Comment>({
    queryKey: postId,
    load: (page) => listComments(postId, page),
  })

  function updateThread(id: string, update: (thread: Thread) => Thread) {
    setThreads((previous) => ({
      ...previous,
      [id]: update(previous[id] ?? emptyThread),
    }))
  }

  async function loadReplies(id: string, page: number) {
    updateThread(id, (thread) => ({
      ...thread,
      status: 'loading',
      error: undefined,
    }))
    try {
      const result = await listReplies(postId, id, page)
      updateThread(id, (thread) => ({
        ...thread,
        status: 'ready',
        replies: merge(thread.replies, result.items),
        page,
        hasMore: page * result.limit < result.total,
      }))
    } catch (error) {
      updateThread(id, (thread) => ({
        ...thread,
        status: 'error',
        error: errorMessage(error),
      }))
    }
  }

  function toggleReplies(id: string) {
    const thread = threads[id] ?? emptyThread
    updateThread(id, (current) => ({
      ...current,
      expanded: !current.expanded,
    }))
    if (!thread.expanded && thread.page === 0) void loadReplies(id, 1)
  }

  function loadMoreReplies(id: string) {
    void loadReplies(id, (threads[id]?.page ?? 0) + 1)
  }

  async function addComment(text: string, parentId: string | null) {
    let created: Comment
    try {
      created = await withToken((token) =>
        createComment(postId, { text, parentId }, token),
      )
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) requireLogin()
      throw error
    }
    onCreated()
    if (!parentId) {
      // Entra no fim: a conversa está em ordem do mais antigo ao mais novo.
      list.setItems((items) => [...items, created])
      return
    }
    const thread = threads[parentId]
    list.setItems((items) =>
      items.map((item) =>
        item.id === parentId
          ? { ...item, repliesCount: item.repliesCount + 1 }
          : item,
      ),
    )
    updateThread(parentId, (current) => ({
      ...current,
      expanded: true,
      replies: merge(current.replies, [created]),
    }))
    // Se as respostas ainda não tinham sido abertas, busca as anteriores.
    if (!thread || thread.page === 0) void loadReplies(parentId, 1)
  }

  return { list, threads, toggleReplies, loadMoreReplies, addComment }
}
