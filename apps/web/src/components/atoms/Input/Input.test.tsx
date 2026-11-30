import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from './Input.tsx'

describe('Input', () => {
  it('repassa as props nativas e aceita digitação', async () => {
    render(<Input aria-label="Usuário" placeholder="usuario123" />)
    const input = screen.getByRole('textbox', { name: 'Usuário' })

    await userEvent.type(input, 'maria')

    expect(input).toHaveValue('maria')
    expect(input).toHaveAttribute('placeholder', 'usuario123')
  })
})
