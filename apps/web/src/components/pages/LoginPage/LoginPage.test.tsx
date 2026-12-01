import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { tokenStorage } from '../../../auth/tokenStorage.ts'
import { ana, mockApi, token } from '../../../test/api.ts'
import { renderWithApp } from '../../../test/render.tsx'
import { LoginPage } from './LoginPage.tsx'

async function fillAndSubmit() {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Email'), ana.email)
  await user.type(screen.getByLabelText('Senha'), 'segredo12')
  await user.click(screen.getByRole('button', { name: 'Login' }))
}

describe('LoginPage', () => {
  it('apresenta o formulário, o login social e o link de cadastro', () => {
    renderWithApp(<LoginPage />, '/login')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Login' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Github' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Gmail' })).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Crie seu cadastro!' }),
    ).toHaveAttribute('href', '/cadastro')
  })

  it('define o título da página', () => {
    renderWithApp(<LoginPage />, '/login')

    expect(document.title).toBe('Login | Code Connect')
  })

  it('autentica com os dados digitados', async () => {
    const fetchMock = mockApi({
      'POST /v1/tokens': { body: token },
      'GET /v1/users/me': { body: ana },
    })
    renderWithApp(<LoginPage />, '/login')

    await fillAndSubmit()

    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      email: ana.email,
      password: 'segredo12',
    })
    expect(tokenStorage.read()).toBe(token.accessToken)
  })

  it('mostra o motivo quando a API recusa as credenciais', async () => {
    mockApi({
      'POST /v1/tokens': {
        status: 401,
        body: { message: 'Email ou senha inválidos.' },
      },
    })
    renderWithApp(<LoginPage />, '/login')

    await fillAndSubmit()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email ou senha inválidos.',
    )
    expect(screen.getByLabelText('Senha')).toHaveValue('segredo12')
  })

  it('mostra o aviso deixado pelo cadastro', () => {
    renderWithApp(<LoginPage />, {
      pathname: '/login',
      state: { notice: 'Conta criada. Faça seu login.' },
    })

    expect(screen.getByRole('status')).toHaveTextContent(
      'Conta criada. Faça seu login.',
    )
  })
})
