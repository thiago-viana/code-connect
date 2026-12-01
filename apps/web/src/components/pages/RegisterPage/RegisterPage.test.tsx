import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { tokenStorage } from '../../../auth/tokenStorage.ts'
import { ana, mockApi, token } from '../../../test/api.ts'
import { renderWithApp } from '../../../test/render.tsx'
import { RegisterPage } from './RegisterPage.tsx'

async function fillAndSubmit() {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Nome'), 'Ana')
  await user.type(screen.getByLabelText('Email'), ana.email)
  await user.type(screen.getByLabelText('Senha'), 'segredo12')
  await user.click(screen.getByRole('button', { name: 'Cadastrar' }))
}

describe('RegisterPage', () => {
  it('apresenta o formulário, o login social e o link de login', () => {
    renderWithApp(<RegisterPage />, '/cadastro')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Cadastro' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Cadastrar' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Github' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Gmail' })).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Faça seu login!' }),
    ).toHaveAttribute('href', '/login')
  })

  it('define o título da página', () => {
    renderWithApp(<RegisterPage />, '/cadastro')

    expect(document.title).toBe('Cadastro | Code Connect')
  })

  it('cadastra e já faz o login', async () => {
    mockApi({
      'POST /v1/users': { status: 201, body: ana },
      'POST /v1/tokens': { body: token },
      'GET /v1/users/me': { body: ana },
    })
    renderWithApp(<RegisterPage />, '/cadastro')

    await fillAndSubmit()

    await waitFor(() => expect(tokenStorage.read()).toBe(token.accessToken))
  })

  it('mostra o email já cadastrado no campo, sem tentar o login', async () => {
    const fetchMock = mockApi({
      'POST /v1/users': {
        status: 409,
        body: { message: 'Email já cadastrado.' },
      },
    })
    renderWithApp(<RegisterPage />, '/cadastro')

    await fillAndSubmit()

    const email = screen.getByLabelText('Email')
    await waitFor(() =>
      expect(email).toHaveAccessibleDescription('Email já cadastrado.'),
    )
    expect(email).toHaveFocus()
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it('vai para o login com um aviso se só o login falhar', async () => {
    mockApi({
      'POST /v1/users': { status: 201, body: ana },
      'POST /v1/tokens': { status: 500 },
    })
    renderWithApp(<RegisterPage />, '/cadastro')

    await fillAndSubmit()

    await waitFor(() =>
      expect(screen.getByTestId('path')).toHaveTextContent('/login'),
    )
  })
})
