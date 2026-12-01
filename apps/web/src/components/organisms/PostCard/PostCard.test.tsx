import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { post } from '../../../test/api.ts'
import { PostCard } from './PostCard.tsx'

function renderCard(props: Partial<Parameters<typeof PostCard>[0]> = {}) {
  const onLike = vi.fn()
  const onShare = vi.fn()
  render(
    <MemoryRouter>
      <PostCard post={post} onLike={onLike} onShare={onShare} {...props} />
    </MemoryRouter>,
  )
  return { onLike, onShare }
}

describe('PostCard', () => {
  it('mostra o post e leva ao detalhe e aos comentários', () => {
    renderCard()

    expect(
      screen.getByRole('link', { name: 'Kit de interface' }),
    ).toHaveAttribute('href', `/posts/${post.id}`)
    expect(
      screen.getByRole('link', { name: 'Comentários 1' }),
    ).toHaveAttribute('href', `/posts/${post.id}#comentarios`)
    expect(screen.getByRole('list', { name: 'Tags' })).toHaveTextContent(
      'ReactCSS',
    )
    expect(screen.getByText('Júlio')).toBeInTheDocument()
  })

  it('permite curtir e compartilhar, e mostra o retorno', async () => {
    const { onLike, onShare } = renderCard({ notice: 'Link copiado.' })

    await userEvent.click(screen.getByRole('button', { name: 'Curtir 3' }))
    await userEvent.click(
      screen.getByRole('button', { name: 'Compartilhar 2' }),
    )

    expect(onLike).toHaveBeenCalledWith(post)
    expect(onShare).toHaveBeenCalledWith(post)
    expect(screen.getByRole('status')).toHaveTextContent('Link copiado.')
  })

  it('no detalhe, o título é o da página, sem link', () => {
    renderCard({ variant: 'details' })

    expect(
      screen.getByRole('heading', { level: 1, name: 'Kit de interface' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: 'Kit de interface' }),
    ).toBeNull()
  })

  it('não interpreta o conteúdo do usuário como HTML', () => {
    renderCard({ post: { ...post, description: '<b>negrito</b>' } })

    expect(screen.getByText('<b>negrito</b>')).toBeInTheDocument()
  })

  it('resume a descrição longa no feed e a mostra inteira no detalhe', () => {
    const long = `${'palavra '.repeat(40)}fim`
    const { unmount } = render(
      <MemoryRouter>
        <PostCard
          post={{ ...post, description: long }}
          onLike={() => {}}
          onShare={() => {}}
        />
      </MemoryRouter>,
    )
    expect(screen.queryByText(long)).toBeNull()
    expect(screen.getByText(/palavra…$/)).toBeInTheDocument()
    unmount()

    render(
      <MemoryRouter>
        <PostCard
          variant="details"
          post={{ ...post, description: long }}
          onLike={() => {}}
          onShare={() => {}}
        />
      </MemoryRouter>,
    )
    expect(screen.getByText(long)).toBeInTheDocument()
  })
})
