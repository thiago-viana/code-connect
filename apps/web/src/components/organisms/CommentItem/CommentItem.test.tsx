import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { comment } from '../../../test/api.ts'
import { CommentItem } from './CommentItem.tsx'

const reply = {
  ...comment,
  id: 'resposta',
  parentId: comment.id,
  text: 'Obrigado!',
  author: { id: '2', name: 'Júlio' },
}

function renderItem(props: Partial<Parameters<typeof CommentItem>[0]> = {}) {
  const handlers = {
    onRequireLogin: vi.fn(),
    onToggleReplies: vi.fn(),
    onLoadMoreReplies: vi.fn(),
    onReply: vi.fn<(text: string) => Promise<void>>(async () => {}),
  }
  render(
    <CommentItem comment={comment} canReply {...handlers} {...props} />,
  )
  return handlers
}

const click = (name: string) =>
  userEvent.click(screen.getByRole('button', { name }))

describe('CommentItem', () => {
  it('abre e esconde as respostas', async () => {
    const { onToggleReplies } = renderItem({
      comment: { ...comment, repliesCount: 1 },
    })

    await click('Ver respostas de Márcia')

    expect(onToggleReplies).toHaveBeenCalledOnce()
  })

  it('mostra as respostas abertas', () => {
    renderItem({
      comment: { ...comment, repliesCount: 1 },
      thread: {
        expanded: true,
        status: 'ready',
        replies: [reply],
        page: 1,
        hasMore: false,
      },
    })

    expect(screen.getByText('Obrigado!')).toBeInTheDocument()
    expect(
      screen.getByRole('button', {
        name: 'Ocultar respostas de Márcia',
        expanded: true,
      }),
    ).toBeInTheDocument()
  })

  it('responde e fecha o formulário', async () => {
    const { onReply } = renderItem()

    await click('Responder a Márcia')
    const field = screen.getByLabelText('Resposta para Márcia')
    expect(field).toHaveFocus()

    await userEvent.type(field, 'Concordo')
    await click('Enviar resposta')

    expect(onReply).toHaveBeenCalledWith('Concordo')
    expect(screen.queryByLabelText('Resposta para Márcia')).toBeNull()
  })

  it('leva o visitante ao login em vez de abrir o formulário', async () => {
    const { onRequireLogin } = renderItem({ canReply: false })

    await click('Responder a Márcia')

    expect(onRequireLogin).toHaveBeenCalledOnce()
    expect(screen.queryByRole('textbox')).toBeNull()
  })
})
