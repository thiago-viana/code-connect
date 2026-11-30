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
    identifier: screen.getByLabelText('Email ou usuário'),
    password: screen.getByLabelText('Senha'),
    remember: screen.getByRole('checkbox', { name: 'Lembrar-me' }),
    submit: screen.getByRole('button', { name: 'Login' }),
  }
}

describe('LoginForm', () => {
  it('envia as credenciais preenchidas', async () => {
    const { user, onSubmit, identifier, password, submit } = setup()

    await user.type(identifier, '  maria ')
    await user.type(password, 'segredo')
    await user.click(submit)

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      identifier: 'maria',
      password: 'segredo',
      remember: true,
    })
  })

  it('envia remember falso quando a opção é desmarcada', async () => {
    const { user, onSubmit, identifier, password, remember, submit } = setup()

    await user.type(identifier, 'maria')
    await user.type(password, 'segredo')
    await user.click(remember)
    await user.click(submit)

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ remember: false }),
    )
  })

  it('não envia vazio, mostra os erros e foca o primeiro campo', async () => {
    const { user, onSubmit, identifier, password, submit } = setup()

    await user.click(submit)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(identifier).toHaveAccessibleDescription(
      'Informe seu email ou usuário.',
    )
    expect(password).toHaveAccessibleDescription('Informe sua senha.')
    expect(identifier).toHaveFocus()
  })

  it('foca a senha quando só ela está vazia', async () => {
    const { user, onSubmit, identifier, password, submit } = setup()

    await user.type(identifier, 'maria')
    await user.click(submit)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(identifier).toBeValid()
    expect(password).toHaveFocus()
  })

  it('tem o link de recuperação de senha', () => {
    setup()

    expect(
      screen.getByRole('link', { name: 'Esqueci a senha' }),
    ).toHaveAttribute('href', '/esqueci-a-senha')
  })
})
