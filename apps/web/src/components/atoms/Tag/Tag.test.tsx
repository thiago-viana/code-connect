import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Tag } from './Tag.tsx'

describe('Tag', () => {
  it('é só um texto sem ações', () => {
    render(<Tag label="React" />)

    expect(screen.getByText('React')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('pode ser escolhida', async () => {
    const onSelect = vi.fn()
    render(<Tag label="React" onSelect={onSelect} />)

    await userEvent.click(screen.getByRole('button', { name: 'React' }))

    expect(onSelect).toHaveBeenCalledOnce()
  })

  it('pode ser removida', async () => {
    const onRemove = vi.fn()
    render(<Tag label="React" onRemove={onRemove} />)

    await userEvent.click(screen.getByRole('button', { name: 'Remover React' }))

    expect(onRemove).toHaveBeenCalledOnce()
  })
})
