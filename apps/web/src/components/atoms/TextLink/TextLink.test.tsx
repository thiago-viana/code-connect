import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { TextLink } from './TextLink.tsx'

describe('TextLink', () => {
  it('navega para o destino ao ser clicado', async () => {
    render(
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<TextLink to="/destino">Ir</TextLink>} />
          <Route path="/destino" element={<p>Chegou</p>} />
        </Routes>
      </MemoryRouter>,
    )

    await userEvent.click(screen.getByRole('link', { name: 'Ir' }))

    expect(screen.getByText('Chegou')).toBeInTheDocument()
  })

  it('navega também com a aparência de botão', () => {
    render(
      <MemoryRouter>
        <TextLink to="/publicar" variant="outline">
          Publicar
        </TextLink>
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Publicar' })).toHaveAttribute(
      'href',
      '/publicar',
    )
  })
})
