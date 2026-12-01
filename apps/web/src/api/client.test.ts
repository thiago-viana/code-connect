import { mockApi } from '../test/api.ts'
import {
  ApiError,
  NETWORK_ERROR_MESSAGE,
  request,
  SERVER_ERROR_MESSAGE,
} from './client.ts'

describe('request', () => {
  it('envia JSON e o token, e devolve o corpo', async () => {
    const fetchMock = mockApi({ 'POST /v1/x': { body: { ok: true } } })

    await expect(
      request('/v1/x', { method: 'POST', body: { a: 1 }, token: 'abc' }),
    ).resolves.toEqual({ ok: true })

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('http://localhost:3000/v1/x')
    expect(init).toMatchObject({
      method: 'POST',
      body: '{"a":1}',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer abc',
      },
    })
  })

  it('não manda cabeçalhos desnecessários num GET anônimo', async () => {
    const fetchMock = mockApi({ 'GET /v1/x': { body: {} } })

    await request('/v1/x')

    expect(fetchMock.mock.calls[0][1]).toMatchObject({ headers: {} })
  })

  it('separa os erros de validação por campo', async () => {
    mockApi({
      'GET /v1/x': {
        status: 400,
        body: {
          message: [
            'email: Informe um email válido.',
            'password: Informe sua senha.',
          ],
        },
      },
    })

    await expect(request('/v1/x')).rejects.toMatchObject({
      status: 400,
      message: 'Informe um email válido.',
      fieldErrors: {
        email: 'Informe um email válido.',
        password: 'Informe sua senha.',
      },
    })
  })

  it('aceita mensagem de validação sem campo', async () => {
    mockApi({
      'GET /v1/x': { status: 400, body: { message: ['Envie um corpo JSON.'] } },
    })

    await expect(request('/v1/x')).rejects.toMatchObject({
      message: 'Envie um corpo JSON.',
      fieldErrors: {},
    })
  })

  it.each([401, 409])('usa a mensagem da API no %i', async (status) => {
    mockApi({ 'GET /v1/x': { status, body: { message: 'Motivo.' } } })

    await expect(request('/v1/x')).rejects.toMatchObject({
      status,
      message: 'Motivo.',
    })
  })

  it.each([
    ['sem corpo JSON', { status: 502 }],
    [
      'com detalhe interno',
      { status: 500, body: { message: 'stack trace interno' } },
    ],
    ['de sucesso sem JSON', { status: 200 }],
  ])('usa a mensagem genérica em resposta %s', async (_, reply) => {
    mockApi({ 'GET /v1/x': reply })

    await expect(request('/v1/x')).rejects.toThrow(SERVER_ERROR_MESSAGE)
  })

  it.each([
    ['falha de rede', new TypeError('Failed to fetch')],
    ['tempo limite', new DOMException('timeout', 'TimeoutError')],
  ])('trata %s como erro de conexão', async (_, failure) => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(failure))

    const error = await request('/v1/x').catch((reason: unknown) => reason)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 0, message: NETWORK_ERROR_MESSAGE })
  })

  it('define um tempo limite para a requisição', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout')
    mockApi({ 'GET /v1/x': { body: {} } })

    await request('/v1/x')

    expect(timeout).toHaveBeenCalledWith(10_000)
    timeout.mockRestore()
  })

  it('envia um FormData sem fixar o Content-Type', async () => {
    const fetchMock = mockApi({ 'POST /v1/x': { status: 201, body: {} } })
    const body = new FormData()

    await request('/v1/x', { method: 'POST', body })

    expect(fetchMock.mock.calls[0][1]).toMatchObject({ body, headers: {} })
  })

  it('aceita o 204, sem corpo', async () => {
    mockApi({ 'DELETE /v1/x': { status: 204 } })

    await expect(
      request('/v1/x', { method: 'DELETE' }),
    ).resolves.toBeUndefined()
  })
})
