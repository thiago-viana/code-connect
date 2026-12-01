import { validateEmail } from './email.ts'

describe('validateEmail', () => {
  it.each([
    ['', 'Informe seu email.'],
    ['ana', 'Informe um email válido.'],
    ['ana@example', 'Informe um email válido.'],
    ['ana @example.com', 'Informe um email válido.'],
    ['ana@example.com', undefined],
  ])('valida "%s"', (email, message) => {
    expect(validateEmail(email)).toBe(message)
  })
})
