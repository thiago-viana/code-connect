import { render, screen } from '@testing-library/react'
import { BackgroundSymbols } from './BackgroundSymbols.tsx'

describe('BackgroundSymbols', () => {
  it('desenha os dois símbolos sem expô-los a leitores de tela', () => {
    const { container } = render(<BackgroundSymbols />)

    // Imagens decorativas não têm role: a busca é pelo elemento.
    expect(container.querySelectorAll('img[src="/symbol.svg"]')).toHaveLength(2)
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
