import { ana, mockApi, token } from '../test/api.ts'
import { createToken, createUser, getCurrentUser } from './auth.ts'

const sent = (fetchMock: ReturnType<typeof mockApi>) =>
  JSON.parse(String(fetchMock.mock.calls[0][1]?.body))

describe('API de autenticação', () => {
  it('cadastra enviando só nome, email e senha', async () => {
    const fetchMock = mockApi({ 'POST /v1/users': { status: 201, body: ana } })
    const input = { name: 'Ana', email: ana.email, password: 'segredo12' }

    await expect(
      createUser({ ...input, remember: true } as typeof input),
    ).resolves.toEqual(ana)
    expect(sent(fetchMock)).toEqual(input)
  })

  it('transforma o 409 do cadastro em erro do campo email', async () => {
    mockApi({
      'POST /v1/users': {
        status: 409,
        body: { message: 'Email já cadastrado.' },
      },
    })

    await expect(
      createUser({ name: 'Ana', email: ana.email, password: 'segredo12' }),
    ).rejects.toMatchObject({
      fieldErrors: { email: 'Email já cadastrado.' },
    })
  })

  it('pede o token e busca o usuário', async () => {
    const fetchMock = mockApi({
      'POST /v1/tokens': { body: token },
      'GET /v1/users/me': { body: ana },
    })

    await createToken({ email: ana.email, password: 'segredo12' })
    await expect(getCurrentUser(token.accessToken)).resolves.toEqual(ana)

    expect(fetchMock.mock.calls[1][1]).toMatchObject({
      headers: { Authorization: 'Bearer token-de-teste' },
    })
  })
})
