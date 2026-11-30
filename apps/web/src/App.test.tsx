import { render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import App from './App.tsx'

function CurrentPath() {
  return <p data-testid="path">{useLocation().pathname}</p>
}

describe('App', () => {
  it.each(['/', '/login', '/rota-inexistente'])(
    'leva %s à tela de login',
    (path) => {
      render(
        <MemoryRouter initialEntries={[path]}>
          <App />
          <CurrentPath />
        </MemoryRouter>,
      )

      expect(screen.getByTestId('path')).toHaveTextContent('/login')
      expect(
        screen.getByRole('heading', { level: 1, name: 'Login' }),
      ).toBeInTheDocument()
    },
  )
})
