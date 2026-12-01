import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { listPosts, type Post, type PostSort } from '../../../api/posts.ts'
import { listTags } from '../../../api/tags.ts'
import { useAuth } from '../../../auth/useAuth.ts'
import { useAppMenu } from '../../../hooks/useAppMenu.tsx'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.ts'
import { usePagedList } from '../../../hooks/usePagedList.ts'
import { usePostActions } from '../../../hooks/usePostActions.ts'
import { useViewer } from '../../../hooks/useViewer.ts'
import { Button } from '../../atoms/Button/Button.tsx'
import { FormAlert } from '../../molecules/FormAlert/FormAlert.tsx'
import { TabList } from '../../molecules/TabList/TabList.tsx'
import { FeedFilters } from '../../organisms/FeedFilters/FeedFilters.tsx'
import { PostList } from '../../organisms/PostList/PostList.tsx'
import { AppTemplate } from '../../templates/AppTemplate/AppTemplate.tsx'

const SUGGESTIONS = 3

const sortOptions: { value: PostSort; label: string }[] = [
  { value: '-createdAt', label: 'Recentes' },
  { value: '-likes', label: 'Populares' },
]

function useSuggestedTags() {
  const [tags, setTags] = useState<string[]>([])

  useEffect(() => {
    let cancelled = false
    // Há folga, porque as tags já usadas na busca saem das sugestões.
    listTags(SUGGESTIONS * 2).then(
      ({ items }) => {
        if (!cancelled) setTags(items.map(({ name }) => name))
      },
      // Sem sugestões, a busca continua funcionando.
      () => {},
    )
    return () => {
      cancelled = true
    }
  }, [])

  return tags
}

export function FeedPage() {
  useDocumentTitle('Feed')
  const { menu, notice: sessionNotice } = useAppMenu()
  const { ready, user } = useViewer()
  const { withToken } = useAuth()

  // A busca e a ordem ficam na URL, para voltar e compartilhar.
  const [params, setParams] = useSearchParams()
  const terms = params.getAll('q').filter((term) => term.trim())
  const sort: PostSort =
    params.get('sort') === '-likes' ? '-likes' : '-createdAt'

  const list = usePagedList<Post>({
    // Quem está vendo faz parte da consulta, por causa do `likedByMe`.
    queryKey: ready ? JSON.stringify([terms, sort, user?.id]) : null,
    load: (page) =>
      withToken((token) => listPosts({ terms, sort, page }, token), {
        anonymousFallback: true,
      }),
  })
  const { notice, toggleLike, share } = usePostActions((id, update) =>
    list.setItems((posts) =>
      posts.map((post) => (post.id === id ? update(post) : post)),
    ),
  )
  const tags = useSuggestedTags()

  function navigate(nextTerms: string[], nextSort: PostSort) {
    const next = new URLSearchParams(nextTerms.map((term) => ['q', term]))
    if (nextSort !== '-createdAt') next.set('sort', nextSort)
    setParams(next)
  }

  return (
    <AppTemplate menu={{ ...menu, current: 'feed' }} notice={sessionNotice}>
      <h1 className="sr-only">Feed</h1>
      <FeedFilters
        terms={terms}
        suggestions={tags
          .filter(
            (tag) =>
              !terms.some((term) => term.toLowerCase() === tag.toLowerCase()),
          )
          .slice(0, SUGGESTIONS)}
        onChange={(nextTerms) => navigate(nextTerms, sort)}
      />

      <div className="flex flex-col gap-8">
        <TabList
          label="Ordenar posts"
          options={sortOptions}
          value={sort}
          onChange={(nextSort) => navigate(terms, nextSort)}
        />

        {/* Anuncia o resultado de cada busca. */}
        <p role="status" className="sr-only">
          {list.status === 'loading' && 'Carregando posts…'}
          {list.status === 'ready' &&
            (list.total === 1 ? '1 post' : `${list.total} posts`)}
        </p>

        {list.status === 'loading' && (
          <p aria-hidden="true" className="text-center text-lg">
            Carregando posts…
          </p>
        )}

        {list.status === 'error' && (
          <div className="flex flex-col items-center gap-4">
            <FormAlert message={list.error ?? ''} />
            <div className="w-full max-w-xs">
              <Button variant="outline" onClick={list.reload}>
                Carregar o feed de novo
              </Button>
            </div>
          </div>
        )}

        {list.status === 'ready' && list.items.length === 0 && (
          <p className="text-center text-lg">
            {terms.length > 0
              ? 'Nenhum post encontrado para essa busca.'
              : 'Ainda não há posts.'}
          </p>
        )}

        {list.items.length > 0 && (
          <>
            {list.status === 'ready' && list.error && (
              <FormAlert message={list.error} />
            )}
            <PostList
              posts={list.items}
              notice={notice}
              hasMore={list.hasMore}
              loadingMore={list.loadingMore}
              onLoadMore={list.loadMore}
              onLike={toggleLike}
              onShare={share}
            />
          </>
        )}
      </div>
    </AppTemplate>
  )
}
