import type { Comment } from '../../../api/comments.ts'
import type { Thread } from '../../../hooks/useComments.ts'
import { TextButton } from '../../atoms/TextButton/TextButton.tsx'
import { TextLink } from '../../atoms/TextLink/TextLink.tsx'
import { CommentForm } from '../CommentForm/CommentForm.tsx'
import { CommentItem } from '../CommentItem/CommentItem.tsx'

type CommentListProps = {
  comments: Comment[]
  status: 'loading' | 'ready' | 'error'
  error?: string
  hasMore: boolean
  loadingMore: boolean
  threads: Record<string, Thread>
  canComment: boolean
  /** Para onde voltar depois do login. */
  returnTo: string
  onRequireLogin: () => void
  onRetry: () => void
  onLoadMore: () => void
  onToggleReplies: (id: string) => void
  onLoadMoreReplies: (id: string) => void
  onComment: (text: string, parentId: string | null) => Promise<void>
}

export function CommentList({
  comments,
  status,
  error,
  hasMore,
  loadingMore,
  threads,
  canComment,
  returnTo,
  onRequireLogin,
  onRetry,
  onLoadMore,
  onToggleReplies,
  onLoadMoreReplies,
  onComment,
}: CommentListProps) {
  return (
    <section
      id="comentarios"
      aria-labelledby="comentarios-titulo"
      className="flex flex-col gap-6 bg-medium-gray px-4 py-8 text-dark-gray"
    >
      <h2 id="comentarios-titulo" className="text-xl font-semibold">
        Comentários
      </h2>

      {canComment ? (
        <CommentForm
          label="Seu comentário"
          submitLabel="Comentar"
          onSubmit={(text) => onComment(text, null)}
        />
      ) : (
        <div className="flex flex-col items-start gap-2 rounded-lg bg-dark-gray p-4 text-offwhite">
          <p className="text-base">Entre na sua conta para comentar.</p>
          <TextLink to="/login" state={{ from: returnTo }}>
            Fazer login
          </TextLink>
        </div>
      )}

      {status === 'loading' && <p role="status">Carregando comentários…</p>}

      {status === 'error' && (
        <div className="flex flex-col items-start gap-2">
          <p role="alert" className="font-semibold">
            {error}
          </p>
          <TextButton variant="panel" onClick={onRetry}>
            Tentar carregar os comentários de novo
          </TextButton>
        </div>
      )}

      {status === 'ready' && comments.length === 0 && (
        <p>Ainda não há comentários.</p>
      )}

      {comments.length > 0 && (
        <ul className="flex flex-col divide-y divide-dark-gray/40">
          {comments.map((comment) => (
            <li key={comment.id} className="py-4 first:pt-0">
              <CommentItem
                comment={comment}
                thread={threads[comment.id]}
                canReply={canComment}
                onRequireLogin={onRequireLogin}
                onToggleReplies={() => onToggleReplies(comment.id)}
                onLoadMoreReplies={() => onLoadMoreReplies(comment.id)}
                onReply={(text) => onComment(text, comment.id)}
              />
            </li>
          ))}
        </ul>
      )}

      {status === 'ready' && error && (
        <p role="alert" className="font-semibold">
          {error}
        </p>
      )}
      {hasMore && (
        <TextButton
          variant="panel"
          onClick={onLoadMore}
          aria-disabled={loadingMore || undefined}
        >
          {loadingMore ? 'Carregando…' : 'Mais comentários'}
        </TextButton>
      )}
    </section>
  )
}
