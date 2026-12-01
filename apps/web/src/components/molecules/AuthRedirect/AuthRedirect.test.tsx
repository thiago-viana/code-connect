import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { AuthRedirect } from './AuthRedirect.tsx'

describe('AuthRedirect', () => {
  it.each(['stacked', 'inline'] as const)(
    'mostra a pergunta e o link para o destino no layout %s',
    (layout) => {
      render(
        <MemoryRouter>
          <AuthRedirect
            question="Já tem conta?"
            linkText="Entre"
            to="/login"
            icon="login"
            layout={layout}
          />
        </MemoryRouter>,
      )

      expect(screen.getByText('Já tem conta?')).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Entre' })).toHaveAttribute(
        'href',
        '/login',
      )
    },
  )
})
