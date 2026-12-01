import { useState } from 'react'
import type { Comment } from '../../../api/comments.ts'
import type { Thread } from '../../../hooks/useComments.ts'
import { Avatar } from '../../atoms/Avatar/Avatar.tsx'
import { TextButton } from '../../atoms/TextButton/TextButton.tsx'
import { CommentForm } from '../CommentForm/CommentForm.tsx'

function CommentText({ comment }: { comment: Comment }) {
  return (
    <div className="flex items-start gap-2">
      <Avatar name={comment.author.name} />
      <p className="min-w-0 pt-1 text-base whitespace-pre-line">
        <strong className="mr-2 font-semibold">{comment.author.name}</strong>
        {comment.text}
      </p>
    </div>
  )
}

type CommentItemProps = {
  comment: Comment
  thread?: Thread
  /** Visitantes são levados ao login ao tentar responder. */
  canReply: boolean
  onRequireLogin: () => void
  onToggleReplies: () => void
  onLoadMoreReplies: () => void
  onReply: (text: string) => Promise<void>
}

export function CommentItem({
  comment,
  thread,
  canReply,
  onRequireLogin,
  onToggleReplies,
  onLoadMoreReplies,
  onReply,
}: CommentItemProps) {
  // O nome de quem se responde; a resposta entra sempre na mesma conversa.
  const [replyingTo, setReplyingTo] = useState<string>()
  const expanded = thread?.expanded ?? false

  function startReply(author: string) {
    if (canReply) setReplyingTo(author)
    else onRequireLogin()
  }

  const replyButton = (author: string) => (
    <TextButton variant="panel" onClick={() => startReply(author)}>
      Responder <span className="sr-only">a {author}</span>
    </TextButton>
  )

  return (
    <article className="flex flex-col items-start gap-2 text-dark-gray">
      <CommentText comment={comment} />
      {replyButton(comment.author.name)}

      {comment.repliesCount > 0 && (
        <TextButton
          variant="thread"
          aria-expanded={expanded}
          onClick={onToggleReplies}
        >
          {expanded ? 'Ocultar respostas' : 'Ver respostas'}{' '}
          <span className="sr-only">de {comment.author.name}</span>
        </TextButton>
      )}

      {expanded && thread && (
        <div className="flex flex-col items-start gap-2 self-stretch pl-4 md:pl-10">
          <ul className="flex flex-col gap-2 self-stretch">
            {thread.replies.map((reply) => (
              <li key={reply.id} className="flex flex-col items-start gap-2">
                <CommentText comment={reply} />
                {replyButton(reply.author.name)}
              </li>
            ))}
          </ul>
          {thread.status === 'loading' && (
            <p role="status" className="text-base">
              Carregando respostas…
            </p>
          )}
          {thread.status === 'error' && (
            <p role="alert" className="text-base font-semibold">
              {thread.error}
            </p>
          )}
          {thread.hasMore && thread.status !== 'loading' && (
            <TextButton variant="panel" onClick={onLoadMoreReplies}>
              Mais respostas
            </TextButton>
          )}
        </div>
      )}

      {replyingTo && canReply && (
        <div className="flex flex-col items-start gap-2 self-stretch pl-4 md:pl-10">
          <div className="self-stretch">
            <CommentForm
              label={`Resposta para ${replyingTo}`}
              submitLabel="Enviar resposta"
              autoFocus
              onSubmit={async (text) => {
                await onReply(text)
                setReplyingTo(undefined)
              }}
            />
          </div>
          <TextButton variant="panel" onClick={() => setReplyingTo(undefined)}>
            Cancelar resposta
          </TextButton>
        </div>
      )}
    </article>
  )
}
