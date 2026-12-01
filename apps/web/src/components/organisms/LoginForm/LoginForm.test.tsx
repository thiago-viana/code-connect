import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { LoginForm } from './LoginForm.tsx'

function setup() {
  const onSubmit = vi.fn()
  render(
    <MemoryRouter>
      <LoginForm onSubmit={onSubmit} />
    </MemoryRouter>,
  )

  return {
    onSubmit,
    user: userEvent.setup(),
    email: screen.getByLabelText('Email'),
    password: screen.getByLabelText('Senha'),
    remember: screen.getByRole('checkbox', { name: 'Lembrar-me' }),
    submit: screen.getByRole('button', { name: 'Login' }),
  }
}

describe('LoginForm', () => {
  it('envia as credenciais preenchidas', async () => {
    const { user, onSubmit, email, password, submit } = setup()

    await user.type(email, '  maria@exemplo.com ')
    await user.type(password, 'segredo')
    await user.click(submit)

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      email: 'maria@exemplo.com',
      password: 'segredo',
      remember: true,
    })
  })

  it('envia remember falso quando a opção é desmarcada', async () => {
    const { user, onSubmit, email, password, remember, submit } = setup()

    await user.type(email, 'maria@exemplo.com')
    await user.type(password, 'segredo')
    await user.click(remember)
    await user.click(submit)

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ remember: false }),
    )
  })

  it('não envia vazio, mostra os erros e foca o primeiro campo', async () => {
    const { user, onSubmit, email, password, submit } = setup()

    await user.click(submit)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(email).toHaveAccessibleDescription(
      'Informe seu email.',
    )
    expect(password).toHaveAccessibleDescription('Informe sua senha.')
    expect(email).toHaveFocus()
  })

  it('foca a senha quando só ela está vazia', async () => {
    const { user, onSubmit, email, password, submit } = setup()

    await user.type(email, 'maria@exemplo.com')
    await user.click(submit)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(email).toBeValid()
    expect(password).toHaveFocus()
  })

  it('rejeita um email inválido antes de enviar', async () => {
    const { user, onSubmit, email, password, submit } = setup()

    await user.type(email, 'maria')
    await user.type(password, 'segredo')
    await user.click(submit)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(email).toHaveAccessibleDescription('Informe um email válido.')
  })

  it('indica o envio sem desabilitar o botão', async () => {
    const { user, onSubmit, email, password, submit } = setup()
    onSubmit.mockReturnValue(new Promise(() => {}))

    await user.type(email, 'maria@exemplo.com')
    await user.type(password, 'segredo')
    await user.click(submit)

    expect(submit).toHaveTextContent('Entrando…')
    expect(submit).toHaveAttribute('aria-disabled', 'true')
    expect(submit).toBeEnabled()
  })

  it('tem o link de recuperação de senha', () => {
    setup()

    expect(
      screen.getByRole('link', { name: 'Esqueci a senha' }),
    ).toHaveAttribute('href', '/esqueci-a-senha')
  })
})
