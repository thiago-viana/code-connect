import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError, SERVER_ERROR_MESSAGE } from '../api/client.ts'
import { useValidatedForm } from './useValidatedForm.ts'

function Form({ onValid }: { onValid: () => void | Promise<void> }) {
  const { errors, formError, pending, handleSubmit } = useValidatedForm({
    validate: () => ({}),
    onValid,
  })

  return (
    <form onSubmit={handleSubmit}>
      <input name="email" aria-label="Email" />
      <p>{(errors as Record<string, string>).email}</p>
      <p data-testid="geral">{formError}</p>
      <button>{pending ? 'Enviando' : 'Enviar'}</button>
    </form>
  )
}

const submit = () => userEvent.click(screen.getByRole('button'))

describe('useValidatedForm', () => {
  it('indica o envio em andamento e ignora o segundo envio', async () => {
    let finish = () => {}
    const onValid = vi.fn(
      () => new Promise<void>((resolve) => (finish = resolve)),
    )
    render(<Form onValid={onValid} />)

    await submit()
    await submit()

    expect(onValid).toHaveBeenCalledOnce()
    expect(screen.getByRole('button')).toHaveTextContent('Enviando')

    finish()
    expect(await screen.findByText('Enviar')).toBeInTheDocument()
  })

  it('leva o erro de campo da API ao campo, com foco', async () => {
    render(
      <Form
        onValid={() =>
          Promise.reject(new ApiError(409, 'x', { email: 'Email em uso.' }))
        }
      />,
    )

    await submit()

    expect(screen.getByText('Email em uso.')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveFocus()
    expect(screen.getByTestId('geral')).toBeEmptyDOMElement()
  })

  it.each([
    [new ApiError(401, 'Credenciais inválidas.'), 'Credenciais inválidas.'],
    [new ApiError(400, 'Erro solto.', { outro: 'x' }), 'Erro solto.'],
    [new Error('detalhe interno'), SERVER_ERROR_MESSAGE],
  ])('mostra %s como erro geral', async (error, message) => {
    render(<Form onValid={() => Promise.reject(error)} />)

    await submit()

    expect(screen.getByTestId('geral')).toHaveTextContent(message)
  })

  it('limpa o erro geral no envio seguinte', async () => {
    const onValid = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(0, 'Sem conexão.'))
      .mockResolvedValue(undefined)
    render(<Form onValid={onValid} />)

    await submit()
    await submit()

    expect(screen.getByTestId('geral')).toBeEmptyDOMElement()
  })
})
