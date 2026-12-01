import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RegisterForm } from './RegisterForm.tsx'

function setup() {
  const onSubmit = vi.fn()
  render(<RegisterForm onSubmit={onSubmit} />)

  return {
    onSubmit,
    user: userEvent.setup(),
    name: screen.getByLabelText('Nome'),
    email: screen.getByLabelText('Email'),
    password: screen.getByLabelText('Senha'),
    remember: screen.getByRole('checkbox', { name: 'Lembrar-me' }),
    submit: screen.getByRole('button', { name: 'Cadastrar' }),
  }
}

describe('RegisterForm', () => {
  it('envia os dados, aparando nome e email mas não a senha', async () => {
    const { user, onSubmit, name, email, password, submit } = setup()

    await user.type(name, '  Maria Silva ')
    await user.type(email, ' maria@exemplo.com ')
    await user.type(password, ' segredo1 ')
    await user.click(submit)

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      name: 'Maria Silva',
      email: 'maria@exemplo.com',
      password: ' segredo1 ',
      remember: true,
    })
  })

  it('envia remember falso quando a opção é desmarcada', async () => {
    const { user, onSubmit, name, email, password, remember, submit } = setup()

    await user.type(name, 'Maria')
    await user.type(email, 'maria@exemplo.com')
    await user.type(password, '12345678')
    await user.click(remember)
    await user.click(submit)

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ remember: false }),
    )
  })

  it('não envia vazio, mostra os erros e foca o nome', async () => {
    const { user, onSubmit, name, email, password, submit } = setup()

    await user.click(submit)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(name).toHaveAccessibleDescription('Informe seu nome.')
    expect(email).toHaveAccessibleDescription('Informe seu email.')
    expect(password).toHaveAccessibleDescription('Informe sua senha.')
    expect(name).toHaveFocus()
  })

  it.each(['maria', 'maria@exemplo', 'maria @exemplo.com'])(
    'rejeita o email inválido "%s"',
    async (invalidEmail) => {
      const { user, onSubmit, name, email, password, submit } = setup()

      await user.type(name, 'Maria')
      await user.type(email, invalidEmail)
      await user.type(password, '12345678')
      await user.click(submit)

      expect(onSubmit).not.toHaveBeenCalled()
      expect(email).toHaveAccessibleDescription('Informe um email válido.')
      expect(email).toHaveFocus()
    },
  )

  it('recusa senha com mais de 128 caracteres', async () => {
    const { user, onSubmit, name, email, password, submit } = setup()

    await user.type(name, 'Maria')
    await user.type(email, 'maria@exemplo.com')
    await user.click(password)
    await user.paste('a'.repeat(129))
    await user.click(submit)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(password).toHaveAccessibleDescription(
      'A senha deve ter no máximo 128 caracteres.',
    )
  })

  it('indica o envio em andamento', async () => {
    const { user, onSubmit, name, email, password, submit } = setup()
    onSubmit.mockReturnValue(new Promise(() => {}))

    await user.type(name, 'Maria')
    await user.type(email, 'maria@exemplo.com')
    await user.type(password, '12345678')
    await user.click(submit)

    expect(submit).toHaveTextContent('Cadastrando…')
    expect(submit).toHaveAttribute('aria-disabled', 'true')
  })

  it('exige senha com pelo menos 8 caracteres', async () => {
    const { user, onSubmit, name, email, password, submit } = setup()

    await user.type(name, 'Maria')
    await user.type(email, 'maria@exemplo.com')
    await user.type(password, '1234567')
    await user.click(submit)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(password).toHaveAccessibleDescription(
      'A senha deve ter pelo menos 8 caracteres.',
    )
    expect(password).toHaveFocus()

    await user.type(password, '8')
    await user.click(submit)

    expect(onSubmit).toHaveBeenCalledOnce()
    expect(password).toBeValid()
  })
})
