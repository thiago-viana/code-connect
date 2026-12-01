import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TextButton } from './TextButton.tsx'

describe('TextButton', () => {
  it('é um botão que não envia formulários', async () => {
    const onClick = vi.fn()
    render(<TextButton onClick={onClick}>Limpar tudo</TextButton>)
    const button = screen.getByRole('button', { name: 'Limpar tudo' })

    await userEvent.click(button)

    expect(onClick).toHaveBeenCalledOnce()
    expect(button).toHaveAttribute('type', 'button')
  })
})
