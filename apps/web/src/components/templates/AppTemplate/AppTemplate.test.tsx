import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { AppTemplate } from './AppTemplate.tsx'

describe('AppTemplate', () => {
  it('põe o aviso e o conteúdo ao lado do menu', () => {
    render(
      <MemoryRouter>
        <AppTemplate
          menu={{ authenticated: false, onLogout: () => {} }}
          notice={<p>Aviso</p>}
        >
          <h1>Conteúdo</h1>
        </AppTemplate>
      </MemoryRouter>,
    )

    expect(screen.getByRole('main')).toHaveTextContent('AvisoConteúdo')
    expect(
      screen.getByRole('navigation', { name: 'Principal' }),
    ).toBeInTheDocument()
  })
})
