import { mockApi } from '../test/api.ts'
import { uploadImage } from './images.ts'

const file = new File(['x'], 'a.png', { type: 'image/png' })

describe('uploadImage', () => {
  it('envia o arquivo no campo `file`', async () => {
    const fetchMock = mockApi({
      'POST /v1/images': { status: 201, body: { id: '1' } },
    })

    await expect(uploadImage(file, 'abc')).resolves.toEqual({ id: '1' })

    const body = fetchMock.mock.calls[0][1]?.body as FormData
    expect((body.get('file') as File).name).toBe('a.png')
  })

  it.each([
    [413, 'A imagem deve ter no máximo 5 MB.'],
    [415, 'Use uma imagem JPEG, PNG ou WebP.'],
  ])('traduz o %i para o campo da imagem', async (status, message) => {
    mockApi({
      'POST /v1/images': { status, body: { message: 'Payload Too Large' } },
    })

    await expect(uploadImage(file)).rejects.toMatchObject({
      message,
      fieldErrors: { imageId: message },
    })
  })
})
