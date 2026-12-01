import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Textarea } from './Textarea.tsx'

describe('Textarea', () => {
  it('aceita várias linhas', async () => {
    render(<Textarea aria-label="Descrição" />)
    const field = screen.getByRole('textbox', { name: 'Descrição' })

    await userEvent.type(field, 'um{Enter}dois')

    expect(field).toHaveValue('um\ndois')
  })
})
