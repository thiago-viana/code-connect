import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { post } from '../../../test/api.ts'
import { PostList } from './PostList.tsx'

describe('PostList', () => {
  it('lista os posts, com o aviso no certo, e carrega mais', async () => {
    const onLoadMore = vi.fn()
    render(
      <MemoryRouter>
        <PostList
          posts={[post, { ...post, id: '2', title: 'Outro' }]}
          notice={{ postId: '2', message: 'Link copiado.' }}
          hasMore
          loadingMore={false}
          onLoadMore={onLoadMore}
          onLike={() => {}}
          onShare={() => {}}
        />
      </MemoryRouter>,
    )

    const [first, second] = screen.getAllByRole('article')
    expect(second).toHaveTextContent('Link copiado.')
    expect(first).not.toHaveTextContent('Link copiado.')

    await userEvent.click(
      screen.getByRole('button', { name: 'Carregar mais' }),
    )
    expect(onLoadMore).toHaveBeenCalledOnce()
  })
})
