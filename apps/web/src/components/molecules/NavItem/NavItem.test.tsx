import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { NavItem } from './NavItem.tsx'

describe('NavItem', () => {
  it('é um link que indica a página atual', () => {
    render(
      <MemoryRouter>
        <NavItem icon="feed" label="Feed" to="/" active />
      </MemoryRouter>,
    )

    const link = screen.getByRole('link', { name: 'Feed' })
    expect(link).toHaveAttribute('href', '/')
    expect(link).toHaveAttribute('aria-current', 'page')
  })

  it('é um botão quando executa uma ação', async () => {
    const onClick = vi.fn()
    render(<NavItem icon="logout" label="Sair" onClick={onClick} />)

    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))

    expect(onClick).toHaveBeenCalledOnce()
  })
})
