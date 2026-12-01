import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CodeBlock } from './CodeBlock.tsx'

describe('CodeBlock', () => {
  it('mostra o código como texto, alcançável por teclado', async () => {
    render(<CodeBlock code={'<img src=x onerror=alert(1)>\n  const a = 1'} />)
    const block = screen.getByRole('group', { name: 'Código:' })

    expect(block).toHaveTextContent('<img src=x onerror=alert(1)>')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()

    await userEvent.tab()
    expect(block).toHaveFocus()
  })
})
