import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { comment } from '../../../test/api.ts'
import { CommentList } from './CommentList.tsx'

function renderList(
  props: Partial<Parameters<typeof CommentList>[0]> = {},
) {
  const onComment = vi.fn(async () => {})
  render(
    <MemoryRouter>
      <CommentList
        comments={[comment]}
        status="ready"
        hasMore={false}
        loadingMore={false}
        threads={{}}
        canComment
        returnTo="/posts/1"
        onRequireLogin={() => {}}
        onRetry={() => {}}
        onLoadMore={() => {}}
        onToggleReplies={() => {}}
        onLoadMoreReplies={() => {}}
        onComment={onComment}
        {...props}
      />
    </MemoryRouter>,
  )
  return onComment
}

describe('CommentList', () => {
  it('lista e permite comentar', async () => {
    const onComment = renderList()

    expect(screen.getByText('Muito bom!')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Seu comentário'), 'Ótimo')
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))

    expect(onComment).toHaveBeenCalledWith('Ótimo', null)
  })

  it('convida o visitante a entrar, sem formulário', () => {
    renderList({ canComment: false, comments: [] })

    expect(screen.getByRole('link', { name: 'Fazer login' })).toHaveAttribute(
      'href',
      '/login',
    )
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(screen.getByText('Ainda não há comentários.')).toBeInTheDocument()
  })

  it('permite tentar de novo quando a leitura falha', async () => {
    const onRetry = vi.fn()
    renderList({ status: 'error', error: 'sem rede', comments: [], onRetry })

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Tentar carregar os comentários de novo',
      }),
    )

    expect(onRetry).toHaveBeenCalledOnce()
  })
})
