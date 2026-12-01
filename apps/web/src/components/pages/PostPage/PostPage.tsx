import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { ApiError } from '../../../api/client.ts'
import { getPost, type Post } from '../../../api/posts.ts'
import { useAuth } from '../../../auth/useAuth.ts'
import { useAppMenu } from '../../../hooks/useAppMenu.tsx'
import { useComments } from '../../../hooks/useComments.ts'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.ts'
import { errorMessage } from '../../../hooks/usePagedList.ts'
import { usePostActions } from '../../../hooks/usePostActions.ts'
import { useRequireLogin } from '../../../hooks/useRequireLogin.ts'
import { useViewer } from '../../../hooks/useViewer.ts'
import { Button } from '../../atoms/Button/Button.tsx'
import { TextLink } from '../../atoms/TextLink/TextLink.tsx'
import { CodeBlock } from '../../molecules/CodeBlock/CodeBlock.tsx'
import { FormAlert } from '../../molecules/FormAlert/FormAlert.tsx'
import { SearchField } from '../../molecules/SearchField/SearchField.tsx'
import { CommentList } from '../../organisms/CommentList/CommentList.tsx'
import { PostCard } from '../../organisms/PostCard/PostCard.tsx'
import { AppTemplate } from '../../templates/AppTemplate/AppTemplate.tsx'

type PostState =
  | { status: 'loading' }
  | { status: 'ready'; post: Post }
  | { status: 'notFound' }
  | { status: 'error'; message: string }

function usePost(id: string) {
  const { withToken } = useAuth()
  const { ready, user } = useViewer()
  const [state, setState] = useState<PostState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const viewerId = user?.id

  useEffect(() => {
    if (!ready) return
    let cancelled = false
    // Ao entrar ou sair, o post atual fica na tela até chegar o novo.
    withToken((token) => getPost(id, token), { anonymousFallback: true }).then(
      (post) => {
        if (!cancelled) setState({ status: 'ready', post })
      },
      (error: unknown) => {
        if (cancelled) return
        setState(
          error instanceof ApiError && error.status === 404
            ? { status: 'notFound' }
            : { status: 'error', message: errorMessage(error) },
        )
      },
    )
    return () => {
      cancelled = true
    }
  }, [id, ready, viewerId, attempt, withToken])

  function update(change: (post: Post) => Post) {
    setState((current) =>
      current.status === 'ready'
        ? { status: 'ready', post: change(current.post) }
        : current,
    )
  }

  function reload() {
    setState({ status: 'loading' })
    setAttempt((value) => value + 1)
  }

  return { state, update, reload }
}

function PostDetails({ id }: { id: string }) {
  const { menu, notice: sessionNotice } = useAppMenu()
  const { user } = useViewer()
  const requireLogin = useRequireLogin()
  const navigate = useNavigate()
  const { pathname, hash } = useLocation()
  const { state, update, reload } = usePost(id)
  const comments = useComments(id, () =>
    update((post) => ({ ...post, commentsCount: post.commentsCount + 1 })),
  )
  const { notice, toggleLike, share } = usePostActions((_, change) =>
    update(change),
  )
  const scrolled = useRef(false)

  useDocumentTitle(
    state.status === 'ready'
      ? state.post.title
      : state.status === 'notFound'
        ? 'Post não encontrado'
        : 'Post',
  )

  // O link "Comentários" do feed chega antes de o conteúdo existir.
  useEffect(() => {
    if (state.status !== 'ready' || hash !== '#comentarios') return
    if (scrolled.current) return
    scrolled.current = true
    document.getElementById('comentarios')?.scrollIntoView?.()
  }, [state.status, hash])

  return (
    <AppTemplate menu={menu} notice={sessionNotice}>
      {/* No desktop, o Figma não tem a busca no detalhe. */}
      <div className="lg:hidden">
        <SearchField
          onSearch={(term) => navigate(`/?${new URLSearchParams({ q: term })}`)}
        />
      </div>

      {state.status === 'loading' && (
        <>
          <h1 className="sr-only">Post</h1>
          <p role="status">Carregando post…</p>
        </>
      )}

      {state.status === 'notFound' && (
        <div className="flex flex-col items-start gap-4">
          <h1 className="text-2xl font-semibold">Post não encontrado</h1>
          <TextLink to="/">Voltar ao feed</TextLink>
        </div>
      )}

      {state.status === 'error' && (
        <div className="flex flex-col items-start gap-4">
          <h1 className="text-2xl font-semibold">
            Não foi possível abrir o post
          </h1>
          <FormAlert message={state.message} />
          <div className="w-full max-w-xs">
            <Button variant="outline" onClick={reload}>
              Tentar abrir de novo
            </Button>
          </div>
        </div>
      )}

      {state.status === 'ready' && (
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-6">
            <PostCard
              variant="details"
              priority
              post={state.post}
              notice={notice?.message}
              onLike={toggleLike}
              onShare={share}
            />
            {state.post.code && <CodeBlock code={state.post.code} />}
          </div>
          <CommentList
            comments={comments.list.items}
            status={comments.list.status}
            error={comments.list.error}
            hasMore={comments.list.hasMore}
            loadingMore={comments.list.loadingMore}
            threads={comments.threads}
            canComment={Boolean(user)}
            returnTo={`${pathname}#comentarios`}
            onRequireLogin={requireLogin}
            onRetry={comments.list.reload}
            onLoadMore={comments.list.loadMore}
            onToggleReplies={comments.toggleReplies}
            onLoadMoreReplies={comments.loadMoreReplies}
            onComment={comments.addComment}
          />
        </div>
      )}
    </AppTemplate>
  )
}

export function PostPage() {
  const { postId = '' } = useParams()
  // A `key` descarta o estado de um post ao ir para outro.
  return <PostDetails key={postId} id={postId} />
}
