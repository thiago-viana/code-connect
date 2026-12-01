import { IMAGE_MAX_BYTES, validateImage } from './image.ts'

const file = (type: string, size = 1) =>
  new File([new Uint8Array(size)], 'a', { type })

describe('validateImage', () => {
  it('aceita JPEG, PNG e WebP dentro do limite', () => {
    expect(validateImage(file('image/webp'))).toBeUndefined()
  })

  it('recusa outro tipo e arquivo grande', () => {
    expect(validateImage(file('image/svg+xml'))).toMatch(/JPEG/)
    expect(validateImage(file('image/png', IMAGE_MAX_BYTES + 1))).toMatch(/5 MB/)
  })
})
