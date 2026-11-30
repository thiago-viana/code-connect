import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormField } from './FormField.tsx'

describe('FormField', () => {
  it('associa o rótulo ao campo e aceita digitação', async () => {
    render(<FormField label="Usuário" />)
    const input = screen.getByRole('textbox', { name: 'Usuário' })

    await userEvent.type(input, 'maria')

    expect(input).toHaveValue('maria')
    expect(input).toBeValid()
  })

  it('anuncia o erro como descrição do campo', () => {
    render(<FormField label="Usuário" error="Campo obrigatório" />)
    const input = screen.getByRole('textbox', { name: 'Usuário' })

    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription('Campo obrigatório')
  })
})
