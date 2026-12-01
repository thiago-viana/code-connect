import { render, screen } from '@testing-library/react'
import { ResponsiveBanner } from './ResponsiveBanner.tsx'

describe('ResponsiveBanner', () => {
  it('oferece uma imagem, com suas dimensões, para cada tamanho de tela', () => {
    const { container } = render(
      <ResponsiveBanner
        desktop={{ src: '/desktop.webp', width: 407, height: 636 }}
        tablet={{ src: '/tablet.webp', width: 528, height: 415 }}
        mobile={{ src: '/mobile.webp', width: 296, height: 360 }}
        alt="Banner"
      />,
    )

    const image = screen.getByRole('img', { name: 'Banner' })
    expect(image).toHaveAttribute('src', '/mobile.webp')
    expect(image).toHaveAttribute('width', '296')
    expect(image).toHaveAttribute('height', '360')
    expect(image).toHaveAttribute('fetchpriority', 'high')

    // <source> não tem role: a busca é pelo elemento.
    const sources = [...container.querySelectorAll('source')].map((source) =>
      ['srcset', 'width', 'height'].map((name) => source.getAttribute(name)),
    )
    expect(sources).toEqual([
      ['/desktop.webp', '407', '636'],
      ['/tablet.webp', '528', '415'],
    ])
  })
})
