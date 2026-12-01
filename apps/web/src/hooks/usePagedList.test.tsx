import { act, renderHook, waitFor } from '@testing-library/react'
import { ApiError } from '../api/client.ts'
import type { Page } from '../api/page.ts'
import { pageOf } from '../test/api.ts'
import { usePagedList } from './usePagedList.ts'

const item = (id: string) => ({ id })

describe('usePagedList', () => {
  it('descarta a resposta atrasada de uma consulta anterior', async () => {
    const resolvers: Record<string, () => void> = {}
    const { result, rerender } = renderHook(
      ({ query }) =>
        usePagedList({
          queryKey: query,
          load: () =>
            new Promise<Page<{ id: string }>>((resolve) => {
              resolvers[query] = () => resolve(pageOf([item(query)]))
            }),
        }),
      { initialProps: { query: 'antiga' } },
    )
    rerender({ query: 'nova' })

    await act(async () => resolvers.nova())
    await act(async () => resolvers.antiga())

    expect(result.current.items).toEqual([item('nova')])
  })

  it('carrega mais sem repetir itens', async () => {
    const pages = [[item('a'), item('b')], [item('b'), item('c')]]
    const { result } = renderHook(() =>
      usePagedList({
        queryKey: 'q',
        load: async (page) => ({
          items: pages[page - 1],
          page,
          limit: 2,
          total: 4,
        }),
      }),
    )
    await waitFor(() => expect(result.current.hasMore).toBe(true))

    await act(() => result.current.loadMore())

    expect(result.current.items.map(({ id }) => id)).toEqual(['a', 'b', 'c'])
    expect(result.current.hasMore).toBe(false)
  })

  it('mostra o erro e tenta de novo', async () => {
    let attempts = 0
    const { result } = renderHook(() =>
      usePagedList({
        queryKey: 'q',
        load: async () => {
          if (attempts++ === 0) throw new ApiError(0, 'sem rede')
          return pageOf([item('a')])
        },
      }),
    )
    await waitFor(() => expect(result.current.error).toBe('sem rede'))

    act(() => result.current.reload())

    await waitFor(() => expect(result.current.status).toBe('ready'))
  })

  it('não busca nada sem a chave', () => {
    const load = vi.fn()
    const { result } = renderHook(() =>
      usePagedList({ queryKey: null, load }),
    )

    expect(load).not.toHaveBeenCalled()
    expect(result.current.status).toBe('loading')
  })
})
