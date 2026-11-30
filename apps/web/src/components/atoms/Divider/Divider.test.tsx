import { render, screen } from '@testing-library/react'
import { Divider } from './Divider.tsx'

describe('Divider', () => {
  it('mostra o texto central', () => {
    render(<Divider label="ou continue" />)

    expect(screen.getByText('ou continue')).toBeInTheDocument()
  })
})
