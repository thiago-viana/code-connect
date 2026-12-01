import { render, screen } from '@testing-library/react'
import { AuthorBadge } from './AuthorBadge.tsx'

describe('AuthorBadge', () => {
  it('identifica o autor', () => {
    render(<AuthorBadge name="Júlio Andrade" />)

    expect(screen.getByRole('paragraph')).toHaveTextContent(
      'Autor: Júlio Andrade',
    )
  })
})
