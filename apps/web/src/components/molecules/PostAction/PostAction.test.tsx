import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { PostAction } from './PostAction.tsx'

describe('PostAction', () => {
  it('tem a ação e o número no nome, e o estado de marcado', async () => {
    const onClick = vi.fn()
    render(
      <PostAction
        icon="code"
        label="Curtir"
        count={12}
        pressed
        onClick={onClick}
      />,
    )

    await userEvent.click(
      screen.getByRole('button', { name: 'Curtir 12', pressed: true }),
    )

    expect(onClick).toHaveBeenCalledOnce()
  })

  it('pode ser um link', () => {
    render(
      <MemoryRouter>
        <PostAction icon="chat" label="Comentários" count={2} to="/posts/1" />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('link', { name: 'Comentários 2' }),
    ).toHaveAttribute('href', '/posts/1')
  })
})
