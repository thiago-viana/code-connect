import { render } from '@testing-library/react'
import { Icon } from './Icon.tsx'

describe('Icon', () => {
  it.each([
    'arrow-right',
    'clipboard',
    'login',
    'logout',
    'feed',
    'account',
    'info',
    'search',
    'close',
    'code',
    'share',
    'chat',
    'upload',
    'publish',
    'delete',
  ] as const)(
    'renderiza o ícone %s oculto de leitores de tela',
    (name) => {
      const { container } = render(<Icon name={name} size="sm" />)

      // Ícone decorativo não tem role nem texto: a busca é pelo elemento.
      const svg = container.querySelector('svg')
      expect(svg).toHaveAttribute('aria-hidden', 'true')
      expect(svg?.querySelector('path')).toHaveAttribute('d')
    },
  )
})
