import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.tsx'
import { tokenStorage } from './auth/tokenStorage.ts'
import { ana, comment, mockApi, pageOf, post, token } from './test/api.ts'
import { renderWithApp } from './test/render.tsx'

const api = {
  'POST /v1/users': { status: 201, body: ana },
  'POST /v1/tokens': { body: token },
  'GET /v1/users/me': { body: ana },
  'GET /v1/posts': { body: pageOf([post]) },
  'GET /v1/tags': { body: pageOf([]) },
  [`GET /v1/posts/${post.id}`]: { body: post },
  [`GET /v1/posts/${post.id}/comments`]: { body: pageOf([comment]) },
}

const path = () => screen.getByTestId('path')
const heading = (name: string) =>
  screen.findByRole('heading', { level: 1, name })
const menu = () =>
  within(screen.getByRole('navigation', { name: 'Principal' }))

async function signIn(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Email'), ana.email)
  await user.type(screen.getByLabelText('Senha'), 'segredo12')
  await user.click(screen.getByRole('button', { name: 'Login' }))
}

describe('App', () => {
  it.each(['/', '/rota-inexistente', '/esqueci-a-senha', '/sobre'])(
    'mostra o feed ao visitante em %s',
    async (entry) => {
      mockApi(api)

      renderWithApp(<App />, entry)

      expect(
        await screen.findByRole('link', { name: post.title }),
      ).toBeInTheDocument()
      expect(path()).toHaveTextContent(/^\/$/)
    },
  )

  it('navega entre login e cadastro pelos links', async () => {
    renderWithApp(<App />, '/login')
    const user = userEvent.setup()

    await user.click(screen.getByRole('link', { name: 'Crie seu cadastro!' }))
    expect(await heading('Cadastro')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Faça seu login!' }))
    expect(await heading('Login')).toBeInTheDocument()
  })

  it('cadastra e entra direto no feed', async () => {
    mockApi(api)
    renderWithApp(<App />, '/cadastro')
    const user = userEvent.setup()

    await user.type(screen.getByLabelText('Nome'), 'Ana')
    await user.type(screen.getByLabelText('Email'), ana.email)
    await user.type(screen.getByLabelText('Senha'), 'segredo12')
    await user.click(screen.getByRole('button', { name: 'Cadastrar' }))

    expect(await heading('Feed')).toBeInTheDocument()
    expect(menu().getByRole('button', { name: 'Sair' })).toBeInTheDocument()
  })

  it('o menu alterna entre login e sair, sem tirar o visitante do feed', async () => {
    mockApi(api)
    renderWithApp(<App />, '/')
    const user = userEvent.setup()

    await user.click(menu().getByRole('link', { name: 'Login' }))
    await signIn(user)
    await user.click(await screen.findByRole('button', { name: 'Sair' }))

    expect(menu().getByRole('link', { name: 'Login' })).toBeInTheDocument()
    expect(path()).toHaveTextContent(/^\/$/)
    expect(tokenStorage.read()).toBeNull()
  })

  it('pede login para publicar e volta à publicação', async () => {
    mockApi(api)
    renderWithApp(<App />, '/')
    const user = userEvent.setup()

    await user.click(screen.getByRole('link', { name: 'Publicar' }))
    expect(await heading('Login')).toBeInTheDocument()

    await signIn(user)

    expect(await heading('Novo projeto')).toBeInTheDocument()
    expect(path()).toHaveTextContent('/publicar')
  })

  it('pede login para curtir e volta ao post', async () => {
    mockApi(api)
    renderWithApp(<App />, `/posts/${post.id}`)
    const user = userEvent.setup()

    await user.click(
      await screen.findByRole('button', { name: 'Curtir 3' }),
    )
    expect(await heading('Login')).toBeInTheDocument()

    await signIn(user)

    expect(await heading(post.title)).toBeInTheDocument()
    expect(await screen.findByLabelText('Seu comentário')).toBeInTheDocument()
  })

  it('recupera a sessão guardada e sai das telas de visitante', async () => {
    tokenStorage.save(token.accessToken, true)
    mockApi(api)

    renderWithApp(<App />, '/login')

    expect(await heading('Feed')).toBeInTheDocument()
  })

  it('com o token expirado, mostra o feed como visitante', async () => {
    tokenStorage.save('vencido', true)
    mockApi({
      ...api,
      'GET /v1/users/me': { status: 401, body: { message: 'token expired' } },
    })

    renderWithApp(<App />, '/')

    expect(await screen.findByRole('link', { name: 'Login' })).toBeInTheDocument()
    expect(tokenStorage.read()).toBeNull()
  })

  it('com falha ao conferir a sessão, lê o feed e permite repetir', async () => {
    tokenStorage.save(token.accessToken, true)
    let attempts = 0
    mockApi({
      ...api,
      'GET /v1/users/me': () =>
        attempts++ === 0 ? { status: 503 } : { body: ana },
    })
    renderWithApp(<App />, '/')

    expect(
      await screen.findByRole('link', { name: post.title }),
    ).toBeInTheDocument()
    await userEvent.click(
      screen.getByRole('button', { name: 'Tentar novamente' }),
    )

    expect(
      await screen.findByRole('button', { name: 'Sair' }),
    ).toBeInTheDocument()
    expect(tokenStorage.read()).toBe(token.accessToken)
  })
})
