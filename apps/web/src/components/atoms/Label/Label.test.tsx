import { render, screen } from '@testing-library/react'
import { Label } from './Label.tsx'

describe('Label', () => {
  it('dá nome ao campo associado', () => {
    render(
      <>
        <Label htmlFor="nome">Nome</Label>
        <input id="nome" />
      </>,
    )

    expect(screen.getByRole('textbox', { name: 'Nome' })).toBeInTheDocument()
  })
})
