import { render, screen } from '@testing-library/react'
import { Avatar } from './Avatar.tsx'

describe('Avatar', () => {
  it('mostra a inicial do nome, sem ser lido', () => {
    render(<Avatar name=" Júlio " />)

    expect(screen.getByText('J')).toHaveAttribute('aria-hidden', 'true')
  })
})
