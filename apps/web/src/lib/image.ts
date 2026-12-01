// Os mesmos limites da API.
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024

export const IMAGE_TYPE_MESSAGE = 'Use uma imagem JPEG, PNG ou WebP.'
export const IMAGE_SIZE_MESSAGE = 'A imagem deve ter no máximo 5 MB.'

export function validateImage(file: File) {
  if (!IMAGE_TYPES.includes(file.type)) return IMAGE_TYPE_MESSAGE
  if (file.size > IMAGE_MAX_BYTES) return IMAGE_SIZE_MESSAGE
}
