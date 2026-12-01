import { IMAGE_SIZE_MESSAGE, IMAGE_TYPE_MESSAGE } from '../lib/image.ts'
import { ApiError, request } from './client.ts'

// Mensagens dos limites que a API recusa antes de ler o formulário.
const uploadMessages: Record<number, string> = {
  413: IMAGE_SIZE_MESSAGE,
  415: IMAGE_TYPE_MESSAGE,
}

export async function uploadImage(
  file: File,
  token?: string,
): Promise<{ id: string }> {
  const body = new FormData()
  body.set('file', file)
  try {
    return await request('/v1/images', { method: 'POST', body, token })
  } catch (error) {
    if (error instanceof ApiError && uploadMessages[error.status]) {
      const message = uploadMessages[error.status]
      // `imageId` é o nome do campo no formulário de publicação.
      throw new ApiError(error.status, message, { imageId: message })
    }
    throw error
  }
}
