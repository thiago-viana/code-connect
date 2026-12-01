import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { tokenStorage } from '../../../auth/tokenStorage.ts'
import { ana, comment, mockApi, pageOf, post } from '../../../test/api.ts'
import { renderWithApp } from '../../../test/render.tsx'
import { PostPage } from './PostPage.tsx'

const path = `/v1/posts/${post.id}`
const api = {
  [`GET ${path}`]: { body: post },
  [`GET ${path}/comments`]: { body: pageOf([comment]) },
}

const renderPage = () =>
  renderWithApp(
    <Routes>
      <Route path="/posts/:postId" element={<PostPage />} />
      <Route path="*" element={null} />
    </Routes>,
    `/posts/${post.id}`,
  )

const heading = () =>
  screen.findByRole('heading', { level: 1, name: post.title })

describe('PostPage', () => {
  it('mostra o post, o código e os comentários', async () => {
    mockApi(api)

    renderPage()

    expect(await heading()).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Código:' })).toHaveTextContent(
      'const a = 1',
    )
    expect(await screen.findByText('Muito bom!')).toBeInTheDocument()
    expect(screen.queryByLabelText('Seu comentário')).toBeNull()
    expect(document.title).toBe('Kit de interface | Code Connect')
  })

  it('avisa quando o post não existe', async () => {
    mockApi({
      [`GET ${path}`]: { status: 404, body: { message: 'x' } },
      [`GET ${path}/comments`]: { status: 404, body: { message: 'x' } },
    })

    renderPage()

    expect(
      await screen.findByRole('heading', { name: 'Post não encontrado' }),
    ).toBeInTheDocument()
  })

  it('comenta e atualiza a contagem', async () => {
    tokenStorage.save('abc', true)
    mockApi({
      ...api,
      'GET /v1/users/me': { body: ana },
      [`POST ${path}/comments`]: {
        status: 201,
        body: { ...comment, id: 'novo', text: 'Ótimo' },
      },
    })
    renderPage()
    const user = userEvent.setup()

    await user.type(await screen.findByLabelText('Seu comentário'), 'Ótimo')
    await user.click(screen.getByRole('button', { name: 'Comentar' }))

    expect(await screen.findByText('Ótimo')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Comentários 2' }),
    ).toBeInTheDocument()
  })

  it('abre as respostas e responde', async () => {
    tokenStorage.save('abc', true)
    const parent = { ...comment, repliesCount: 1 }
    const reply = {
      ...comment,
      id: 'r1',
      parentId: comment.id,
      text: 'Primeira resposta',
    }
    let listed = 0
    const fetchMock = mockApi({
      ...api,
      'GET /v1/users/me': { body: ana },
      // A primeira leitura é a dos comentários; a segunda, a das respostas.
      [`GET ${path}/comments`]: () => ({
        body: pageOf(listed++ === 0 ? [parent] : [reply]),
      }),
      [`POST ${path}/comments`]: {
        status: 201,
        body: {
          ...reply,
          id: 'r2',
          text: 'Segunda resposta',
          createdAt: '2026-11-30T14:00:00.000Z',
        },
      },
    })
    renderPage()
    const user = userEvent.setup()
    // Espera a sessão: o formulário só existe para quem entrou.
    await screen.findByLabelText('Seu comentário')

    await user.click(
      await screen.findByRole('button', { name: 'Ver respostas de Márcia' }),
    )
    expect(await screen.findByText('Primeira resposta')).toBeInTheDocument()

    await user.click(
      screen.getAllByRole('button', { name: 'Responder a Márcia' })[0],
    )
    await user.type(
      screen.getByLabelText('Resposta para Márcia'),
      'Segunda resposta',
    )
    await user.click(screen.getByRole('button', { name: 'Enviar resposta' }))

    expect(await screen.findByText('Segunda resposta')).toBeInTheDocument()
    const [, init] = fetchMock.mock.calls.find(
      ([, options]) => options?.method === 'POST',
    )!
    expect(JSON.parse(String(init?.body))).toEqual({
      text: 'Segunda resposta',
      parentId: comment.id,
    })
  })

  it('leva ao login quando o token é recusado ao comentar', async () => {
    tokenStorage.save('abc', true)
    mockApi({
      ...api,
      'GET /v1/users/me': { body: ana },
      [`POST ${path}/comments`]: { status: 401, body: { message: 'x' } },
    })
    renderPage()
    const user = userEvent.setup()

    await user.type(await screen.findByLabelText('Seu comentário'), 'oi')
    await user.click(screen.getByRole('button', { name: 'Comentar' }))

    expect(await screen.findByText('/login')).toBeInTheDocument()
    expect(tokenStorage.read()).toBeNull()
  })
})
