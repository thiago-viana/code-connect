import { render, screen } from '@testing-library/react'
import { CardTemplate } from './CardTemplate.tsx'

describe('CardTemplate', () => {
  it('mostra o título e o conteúdo na área principal', () => {
    render(
      <CardTemplate title="Título">
        <p>Conteúdo</p>
      </CardTemplate>,
    )

    expect(screen.getByRole('main')).toHaveTextContent('Conteúdo')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Título' }),
    ).toBeInTheDocument()
  })
})
