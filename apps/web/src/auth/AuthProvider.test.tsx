import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { ApiError } from '../api/client.ts'
import { ana, mockApi, token } from '../test/api.ts'
import { renderWithApp } from '../test/render.tsx'
import { tokenStorage } from './tokenStorage.ts'
import { useAuth } from './useAuth.ts'

function Probe() {
  const { session, login, logout, retry, withToken } = useAuth()
  const [result, setResult] = useState('')

  // O token que a chamada recebeu; a primeira, com token, é recusada.
  function callRefused(anonymousFallback: boolean) {
    withToken(
      async (value) => {
        if (value) throw new ApiError(401, 'recusado')
        return 'como visitante'
      },
      { anonymousFallback },
    ).then(setResult, (error: ApiError) => setResult(error.message))
  }

  return (
    <>
      <p data-testid="status">{session.status}</p>
      <p>{session.status === 'authenticated' && session.user.name}</p>
      <button
        onClick={() =>
          login({ email: ana.email, password: 'x', remember: false }).catch(
            () => {},
          )
        }
      >
        entrar
      </button>
      <button onClick={logout}>sair</button>
      <button onClick={retry}>repetir</button>
      <button onClick={() => withToken(async (v) => v ?? '').then(setResult)}>
        usar token
      </button>
      <button onClick={() => callRefused(true)}>ler</button>
      <button onClick={() => callRefused(false)}>escrever</button>
      <p data-testid="result">{result}</p>
    </>
  )
}

const status = () => screen.getByTestId('status')
const click = (name: string) =>
  userEvent.click(screen.getByRole('button', { name }))

describe('AuthProvider', () => {
  it('começa anônimo sem token, sem chamar a API', () => {
    const fetchMock = mockApi({})

    renderWithApp(<Probe />)

    expect(status()).toHaveTextContent('anonymous')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('recupera a sessão com o token guardado', async () => {
    tokenStorage.save(token.accessToken, true)
    mockApi({ 'GET /v1/users/me': { body: ana } })

    renderWithApp(<Probe />)

    expect(status()).toHaveTextContent('loading')
    expect(await screen.findByText('Ana')).toBeInTheDocument()
    expect(status()).toHaveTextContent('authenticated')
  })

  it('descarta o token recusado com 401', async () => {
    tokenStorage.save('vencido', true)
    mockApi({ 'GET /v1/users/me': { status: 401, body: { message: 'x' } } })

    renderWithApp(<Probe />)

    expect(await screen.findByText('anonymous')).toBeInTheDocument()
    expect(tokenStorage.read()).toBeNull()
  })

  it('mantém o token se o servidor falhar, e permite repetir', async () => {
    tokenStorage.save(token.accessToken, true)
    let attempts = 0
    mockApi({
      'GET /v1/users/me': () =>
        attempts++ === 0 ? { status: 503 } : { body: ana },
    })

    renderWithApp(<Probe />)

    expect(await screen.findByText('error')).toBeInTheDocument()
    expect(tokenStorage.read()).toBe(token.accessToken)

    await click('repetir')

    expect(await screen.findByText('Ana')).toBeInTheDocument()
  })

  it('faz login, guarda o token e depois sai', async () => {
    mockApi({
      'POST /v1/tokens': { body: token },
      'GET /v1/users/me': { body: ana },
    })
    renderWithApp(<Probe />)

    await click('entrar')

    expect(await screen.findByText('Ana')).toBeInTheDocument()
    expect(sessionStorage.length).toBe(1)
    expect(localStorage.length).toBe(0)

    await click('sair')

    expect(status()).toHaveTextContent('anonymous')
    expect(tokenStorage.read()).toBeNull()
  })

  it('não guarda nada quando o login falha', async () => {
    mockApi({ 'POST /v1/tokens': { status: 401, body: { message: 'x' } } })
    renderWithApp(<Probe />)

    await click('entrar')

    expect(status()).toHaveTextContent('anonymous')
    expect(tokenStorage.read()).toBeNull()
  })

  const signedIn = async () => {
    tokenStorage.save(token.accessToken, true)
    mockApi({ 'GET /v1/users/me': { body: ana } })
    renderWithApp(<Probe />)
    await screen.findByText('Ana')
  }
  const result = () => screen.getByTestId('result')

  it('entrega o token da sessão, mesmo sem o armazenamento', async () => {
    await signedIn()
    // Como num navegador que bloqueia o armazenamento.
    localStorage.clear()

    await click('usar token')

    await waitFor(() => expect(result()).toHaveTextContent(token.accessToken))
  })

  it('numa leitura recusada, sai e repete como visitante', async () => {
    await signedIn()

    await click('ler')

    await waitFor(() => expect(result()).toHaveTextContent('como visitante'))
    expect(status()).toHaveTextContent('anonymous')
    expect(tokenStorage.read()).toBeNull()
  })

  it('numa escrita recusada, sai e repassa o erro', async () => {
    await signedIn()

    await click('escrever')

    await waitFor(() => expect(result()).toHaveTextContent('recusado'))
    expect(status()).toHaveTextContent('anonymous')
  })
})
