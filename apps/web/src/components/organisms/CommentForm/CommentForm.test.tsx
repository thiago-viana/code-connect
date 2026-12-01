import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CommentForm } from './CommentForm.tsx'

function renderForm(
  onSubmit = vi.fn<(text: string) => Promise<void>>(async () => {}),
) {
  render(
    <CommentForm
      label="Seu comentário"
      submitLabel="Comentar"
      onSubmit={onSubmit}
    />,
  )
  return {
    onSubmit,
    field: screen.getByLabelText('Seu comentário'),
    button: screen.getByRole('button', { name: 'Comentar' }),
  }
}

describe('CommentForm', () => {
  it('envia o texto aparado e limpa o campo', async () => {
    const { onSubmit, field, button } = renderForm()

    await userEvent.type(field, '  Muito bom!  ')
    await userEvent.click(button)

    expect(onSubmit).toHaveBeenCalledWith('Muito bom!')
    expect(field).toHaveValue('')
  })

  it('recusa um comentário vazio, com foco no campo', async () => {
    const { onSubmit, field, button } = renderForm()

    await userEvent.click(button)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(field).toHaveFocus()
    expect(field).toHaveAccessibleDescription('Escreva seu comentário.')
  })

  it('mantém o texto quando o envio falha', async () => {
    const { field, button } = renderForm(
      vi.fn(async () => Promise.reject(new Error('falha'))),
    )

    await userEvent.type(field, 'oi')
    await userEvent.click(button)

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(field).toHaveValue('oi')
  })
})
