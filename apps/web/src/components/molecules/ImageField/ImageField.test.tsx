import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ImageField } from './ImageField.tsx'

const file = new File(['x'], 'projeto.png', { type: 'image/png' })

// O jsdom não cria endereços para arquivos.
beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:previa')
  URL.revokeObjectURL = vi.fn()
})

function renderInForm(error?: string, onChange = vi.fn()) {
  render(
    <form aria-label="Formulário">
      <ImageField
        name="imageId"
        label="Carregar imagem"
        error={error}
        onChange={onChange}
      />
    </form>,
  )
  return onChange
}

describe('ImageField', () => {
  it('mostra a prévia da imagem escolhida e permite removê-la', async () => {
    const onChange = renderInForm()

    await userEvent.upload(screen.getByLabelText('Carregar imagem'), file)

    expect(
      screen.getByRole('img', { name: 'Prévia da imagem escolhida' }),
    ).toHaveAttribute('src', 'blob:previa')
    expect(screen.getByText('projeto.png')).toBeInTheDocument()
    expect(onChange).toHaveBeenLastCalledWith(file)

    await userEvent.click(
      screen.getByRole('button', { name: 'Remover imagem' }),
    )

    expect(screen.queryByText('projeto.png')).not.toBeInTheDocument()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:previa')
    expect(onChange).toHaveBeenLastCalledWith(null)
  })

  it('limpa a prévia quando o formulário é limpo', async () => {
    const onChange = renderInForm()
    await userEvent.upload(screen.getByLabelText('Carregar imagem'), file)

    fireEvent.reset(screen.getByRole('form'))

    expect(screen.queryByText('projeto.png')).not.toBeInTheDocument()
    expect(onChange).toHaveBeenLastCalledWith(null)
  })

  it('associa o erro ao campo', () => {
    renderInForm('Use uma imagem menor.')
    const input = screen.getByLabelText('Carregar imagem')

    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Use uma imagem menor.')
  })
})
