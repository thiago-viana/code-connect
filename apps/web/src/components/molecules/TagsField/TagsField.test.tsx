import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TagsField } from './TagsField.tsx'

function renderField() {
  const onSubmit = vi.fn()
  render(
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(new FormData(event.currentTarget).getAll('tag'))
      }}
    >
      <TagsField label="Tags" name="tags" entryName="tag" />
      <button type="submit">Enviar</button>
    </form>,
  )
  return { onSubmit, field: screen.getByLabelText('Tags') }
}

describe('TagsField', () => {
  it('acrescenta com Enter ou vírgula, sem repetir, e envia as tags', async () => {
    const { field, onSubmit } = renderField()
    const user = userEvent.setup()

    await user.type(field, 'React{Enter}CSS,react{Enter}')

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(field).toHaveValue('')
    expect(onSubmit).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Enviar' }))
    expect(onSubmit).toHaveBeenCalledWith(['React', 'CSS'])
  })

  it('remove uma tag e devolve o foco ao campo', async () => {
    const { field } = renderField()
    const user = userEvent.setup()
    await user.type(field, 'React{Enter}')

    await user.click(screen.getByRole('button', { name: 'Remover React' }))

    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    expect(field).toHaveFocus()
  })

  it('envia o formulário com Enter no campo vazio', async () => {
    const { field, onSubmit } = renderField()

    await userEvent.type(field, '{Enter}')

    expect(onSubmit).toHaveBeenCalledOnce()
  })
})
