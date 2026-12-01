import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { SideMenu } from './SideMenu.tsx'

function renderMenu(authenticated: boolean, onLogout = vi.fn()) {
  render(
    <MemoryRouter>
      <SideMenu
        authenticated={authenticated}
        onLogout={onLogout}
        current="feed"
      />
    </MemoryRouter>,
  )
}

describe('SideMenu', () => {
  it('oferece login ao visitante', () => {
    renderMenu(false)

    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute(
      'href',
      '/login',
    )
    expect(screen.getByRole('link', { name: 'Publicar' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Feed' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.queryByRole('link', { name: 'Perfil' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Sair' })).toBeNull()
  })

  it('oferece sair a quem está logado', async () => {
    const onLogout = vi.fn()
    renderMenu(true, onLogout)

    expect(screen.getByRole('link', { name: 'Perfil' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Login' })).toBeNull()

    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))

    expect(onLogout).toHaveBeenCalledOnce()
  })
})
