import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { tokenStorage } from '../../../auth/tokenStorage.ts'
import { ana, mockApi, pageOf, post } from '../../../test/api.ts'
import { renderWithApp } from '../../../test/render.tsx'
import { FeedPage } from './FeedPage.tsx'

const api = {
  'GET /v1/posts': { body: pageOf([post]) },
  'GET /v1/tags': { body: pageOf([{ name: 'React', postsCount: 2 }]) },
}

const feedUrls = (fetchMock: ReturnType<typeof mockApi>) =>
  fetchMock.mock.calls
    .map(([url]) => new URL(url))
    .filter((url) => url.pathname === '/v1/posts')
    .map((url) => url.search)

const title = () => screen.findByRole('link', { name: post.title })

describe('FeedPage', () => {
  it('mostra o feed ao visitante', async () => {
    mockApi(api)

    renderWithApp(<FeedPage />)

    expect(await title()).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
    expect(document.title).toBe('Feed | Code Connect')
  })

  it('leva a busca e a ordem ao backend', async () => {
    const fetchMock = mockApi(api)
    renderWithApp(<FeedPage />)
    const user = userEvent.setup()
    await title()

    await user.type(screen.getByRole('searchbox'), 'botão{Enter}')
    await user.click(await screen.findByRole('button', { name: 'React' }))
    await user.click(screen.getByRole('button', { name: 'Populares' }))

    await waitFor(() =>
      expect(feedUrls(fetchMock).at(-1)).toBe(
        '?q=bot%C3%A3o&q=React&sort=-likes&page=1',
      ),
    )
  })

  it('lê a busca da URL e avisa quando nada é encontrado', async () => {
    const fetchMock = mockApi({ ...api, 'GET /v1/posts': { body: pageOf([]) } })

    renderWithApp(<FeedPage />, '/?q=nada')

    expect(
      await screen.findByText('Nenhum post encontrado para essa busca.'),
    ).toBeInTheDocument()
    expect(feedUrls(fetchMock)).toEqual(['?q=nada&sort=-createdAt&page=1'])
  })

  it('permite tentar de novo depois de uma falha', async () => {
    let attempts = 0
    mockApi({
      ...api,
      'GET /v1/posts': () =>
        attempts++ === 0 ? { status: 500 } : { body: pageOf([post]) },
    })
    renderWithApp(<FeedPage />)

    await userEvent.click(
      await screen.findByRole('button', { name: 'Carregar o feed de novo' }),
    )

    expect(await title()).toBeInTheDocument()
  })

  it('leva o visitante ao login ao curtir', async () => {
    const fetchMock = mockApi(api)
    renderWithApp(<FeedPage />)
    await title()

    await userEvent.click(screen.getByRole('button', { name: 'Curtir 3' }))

    expect(screen.getByTestId('path')).toHaveTextContent('/login')
    expect(fetchMock.mock.calls.every(([, init]) => init?.method === 'GET')).toBe(
      true,
    )
  })

  it('curte e desfaz quando há login', async () => {
    tokenStorage.save('abc', true)
    mockApi({
      ...api,
      'GET /v1/users/me': { body: ana },
      [`POST /v1/posts/${post.id}/likes`]: {
        status: 201,
        body: { likesCount: 4 },
      },
      [`DELETE /v1/posts/${post.id}/likes/me`]: { status: 204 },
    })
    renderWithApp(<FeedPage />)
    const user = userEvent.setup()
    await title()

    await user.click(screen.getByRole('button', { name: 'Curtir 3' }))
    const liked = await screen.findByRole('button', {
      name: 'Curtir 4',
      pressed: true,
    })

    await user.click(liked)

    expect(
      await screen.findByRole('button', { name: 'Curtir 3', pressed: false }),
    ).toBeInTheDocument()
  })

  it('desfaz a curtida na tela quando a API falha', async () => {
    tokenStorage.save('abc', true)
    mockApi({
      ...api,
      'GET /v1/users/me': { body: ana },
      [`POST /v1/posts/${post.id}/likes`]: { status: 500 },
    })
    renderWithApp(<FeedPage />)
    await title()

    await userEvent.click(screen.getByRole('button', { name: 'Curtir 3' }))

    expect(
      await screen.findByText('Algo deu errado no servidor. Tente novamente.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Curtir 3', pressed: false }),
    ).toBeInTheDocument()
  })

  it('copia o link e conta o compartilhamento', async () => {
    mockApi({
      ...api,
      [`POST /v1/posts/${post.id}/shares`]: {
        status: 201,
        body: { sharesCount: 3 },
      },
    })
    renderWithApp(<FeedPage />)
    // O `setup` instala uma área de transferência de teste.
    const user = userEvent.setup()
    await title()

    await user.click(screen.getByRole('button', { name: 'Compartilhar 2' }))

    expect(await screen.findByText('Link copiado.')).toBeInTheDocument()
    await expect(navigator.clipboard.readText()).resolves.toContain(
      `/posts/${post.id}`,
    )
    expect(
      await screen.findByRole('button', { name: 'Compartilhar 3' }),
    ).toBeInTheDocument()
  })
})
