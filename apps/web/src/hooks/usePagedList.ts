import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, SERVER_ERROR_MESSAGE } from '../api/client.ts'
import type { Page } from '../api/page.ts'

export const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : SERVER_ERROR_MESSAGE

type State<Item> = {
  /** A consulta a que os itens pertencem. */
  key: string | null
  status: 'loading' | 'ready' | 'error'
  items: Item[]
  page: number
  total: number
  hasMore: boolean
  loadingMore: boolean
  error?: string
}

const initialState = {
  key: null,
  status: 'loading' as const,
  items: [],
  page: 0,
  total: 0,
  hasMore: false,
  loadingMore: false,
}

type Options<Item> = {
  /** Identifica a consulta; `null` adia a busca. */
  queryKey: string | null
  load: (page: number) => Promise<Page<Item>>
}

/** Uma coleção carregada aos poucos, com "Carregar mais". */
export function usePagedList<Item extends { id: string }>({
  queryKey,
  load,
}: Options<Item>) {
  const [state, setState] = useState<State<Item>>(initialState)
  const [attempt, setAttempt] = useState(0)
  // Muda a cada consulta: respostas atrasadas são descartadas.
  const generation = useRef(0)
  const busy = useRef(false)
  const loadRef = useRef(load)

  useEffect(() => {
    loadRef.current = load
  })

  useEffect(() => {
    const current = ++generation.current
    busy.current = false
    if (queryKey === null) return

    loadRef.current(1).then(
      ({ items, page, limit, total }) => {
        if (current !== generation.current) return
        setState({
          ...initialState,
          key: queryKey,
          status: 'ready',
          items,
          page,
          total,
          hasMore: page * limit < total,
        })
      },
      (error: unknown) => {
        if (current !== generation.current) return
        setState({
          ...initialState,
          key: queryKey,
          status: 'error',
          error: errorMessage(error),
        })
      },
    )
  }, [queryKey, attempt])

  async function loadMore() {
    if (busy.current) return
    busy.current = true
    const current = generation.current
    setState((previous) => ({
      ...previous,
      loadingMore: true,
      error: undefined,
    }))
    try {
      const { items, page, limit, total } = await loadRef.current(state.page + 1)
      if (current !== generation.current) return
      setState((previous) => {
        // Um item novo empurra os outros: a página seguinte pode repetir um.
        const known = new Set(previous.items.map(({ id }) => id))
        return {
          ...previous,
          items: [...previous.items, ...items.filter((i) => !known.has(i.id))],
          page,
          total,
          hasMore: page * limit < total,
          loadingMore: false,
        }
      })
    } catch (error) {
      if (current !== generation.current) return
      setState((previous) => ({
        ...previous,
        loadingMore: false,
        error: errorMessage(error),
      }))
    } finally {
      if (current === generation.current) busy.current = false
    }
  }

  const reload = useCallback(() => {
    setState(initialState)
    setAttempt((value) => value + 1)
  }, [])

  const setItems = useCallback((update: (items: Item[]) => Item[]) => {
    setState((previous) => ({ ...previous, items: update(previous.items) }))
  }, [])

  const stale = state.key !== queryKey

  return {
    ...state,
    // Enquanto a nova consulta não chega, os itens antigos não valem mais.
    ...(stale ? initialState : {}),
    loadMore,
    reload,
    setItems,
  }
}
