import { render, screen } from '@testing-library/react'
import { ResponsiveBanner } from './ResponsiveBanner.tsx'

describe('ResponsiveBanner', () => {
  it('oferece uma imagem para cada tamanho de tela', () => {
    const { container } = render(
      <ResponsiveBanner
        desktop="/desktop.png"
        tablet="/tablet.png"
        mobile="/mobile.png"
        alt="Banner"
      />,
    )

    expect(screen.getByRole('img', { name: 'Banner' })).toHaveAttribute(
      'src',
      '/mobile.png',
    )
    // <source> não tem role: a busca é pelo elemento.
    const sources = [...container.querySelectorAll('source')]
    expect(sources.map((source) => source.getAttribute('srcset'))).toEqual([
      '/desktop.png',
      '/tablet.png',
    ])
  })
})
