import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { tokenStorage } from '../../../auth/tokenStorage.ts'
import { ana, mockApi, post } from '../../../test/api.ts'
import { renderWithApp } from '../../../test/render.tsx'
import { PublishPage } from './PublishPage.tsx'

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:previa')
  URL.revokeObjectURL = vi.fn()
  tokenStorage.save('abc', true)
})

async function fill() {
  const user = userEvent.setup()
  // Espera a sessão ser conferida, para o token estar disponível.
  await screen.findByRole('button', { name: 'Sair' })
  await user.upload(
    screen.getByLabelText('Carregar imagem'),
    new File(['x'], 'a.png', { type: 'image/png' }),
  )
  await user.type(screen.getByLabelText('Nome do projeto'), 'Meu projeto')
  await user.type(screen.getByLabelText('Descrição'), 'Texto')
  await user.click(screen.getByRole('button', { name: 'Publicar' }))
}

describe('PublishPage', () => {
  it('envia a imagem, publica e abre o post', async () => {
    const fetchMock = mockApi({
      'GET /v1/users/me': { body: ana },
      'POST /v1/images': { status: 201, body: { id: 'imagem-1' } },
      'POST /v1/posts': { status: 201, body: post },
    })
    renderWithApp(<PublishPage />, '/publicar')

    await fill()

    expect(await screen.findByText(`/posts/${post.id}`)).toBeInTheDocument()
    const [, init] = fetchMock.mock.calls.at(-1)!
    expect(JSON.parse(String(init?.body))).toMatchObject({
      title: 'Meu projeto',
      imageId: 'imagem-1',
    })
    expect(document.title).toBe('Publicar | Code Connect')
  })

  it('mostra no campo a imagem recusada, sem publicar', async () => {
    mockApi({
      'GET /v1/users/me': { body: ana },
      'POST /v1/images': { status: 415, body: { message: 'x' } },
    })
    renderWithApp(<PublishPage />, '/publicar')

    await fill()

    expect(
      await screen.findByText('Use uma imagem JPEG, PNG ou WebP.'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Carregar imagem')).toHaveFocus()
  })
})
