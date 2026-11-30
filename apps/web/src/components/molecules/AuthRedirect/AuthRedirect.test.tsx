import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { AuthRedirect } from './AuthRedirect.tsx'

describe('AuthRedirect', () => {
  it('mostra a pergunta e o link para o destino', () => {
    render(
      <MemoryRouter>
        <AuthRedirect
          question="Já tem conta?"
          linkText="Entre"
          to="/login"
          icon="clipboard"
        />
      </MemoryRouter>,
    )

    expect(screen.getByText('Já tem conta?')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Entre' })).toHaveAttribute(
      'href',
      '/login',
    )
  })
})
