import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PostForm } from './PostForm.tsx'

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:previa')
  URL.revokeObjectURL = vi.fn()
})

function renderForm() {
  const onSubmit = vi.fn(async () => {})
  const onDiscard = vi.fn()
  render(<PostForm onSubmit={onSubmit} onDiscard={onDiscard} />)
  return { onSubmit, onDiscard, user: userEvent.setup() }
}

const publish = () => screen.getByRole('button', { name: 'Publicar' })

describe('PostForm', () => {
  it('envia o projeto, incluindo a tag ainda não confirmada', async () => {
    const { onSubmit, user } = renderForm()
    const image = new File(['x'], 'a.png', { type: 'image/png' })

    await user.upload(screen.getByLabelText('Carregar imagem'), image)
    await user.type(screen.getByLabelText('Nome do projeto'), ' Meu projeto ')
    await user.type(screen.getByLabelText('Descrição'), 'Texto')
    await user.type(screen.getByLabelText('Tags'), 'React{Enter}CSS')
    await user.click(publish())

    expect(onSubmit).toHaveBeenCalledWith({
      image,
      title: 'Meu projeto',
      description: 'Texto',
      tags: ['React', 'CSS'],
      code: null,
    })
  })

  it('valida e foca o primeiro campo inválido', async () => {
    const { onSubmit, user } = renderForm()

    await user.click(publish())

    expect(onSubmit).not.toHaveBeenCalled()
    const title = screen.getByLabelText('Nome do projeto')
    expect(title).toHaveFocus()
    expect(title).toHaveAccessibleDescription('Informe o nome do projeto.')
    expect(screen.getByLabelText('Descrição')).toHaveAccessibleDescription(
      'Informe a descrição.',
    )
  })

  it('limita a quantidade de tags', async () => {
    const { user } = renderForm()
    await user.type(screen.getByLabelText('Nome do projeto'), 'a')
    await user.type(screen.getByLabelText('Descrição'), 'b')
    await user.type(screen.getByLabelText('Tags'), '1,2,3,4,5,6,')

    await user.click(publish())

    expect(screen.getByLabelText('Tags')).toHaveAccessibleDescription(
      'Use no máximo 5 tags.',
    )
  })

  it('permite descartar', async () => {
    const { onDiscard, user } = renderForm()

    await user.click(screen.getByRole('button', { name: 'Descartar' }))

    expect(onDiscard).toHaveBeenCalledOnce()
  })
})
