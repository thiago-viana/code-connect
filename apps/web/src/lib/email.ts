// Checagem simples para avisar cedo; quem decide é a API.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(email: string): string | undefined {
  if (!email) return 'Informe seu email.'
  if (!EMAIL_PATTERN.test(email)) return 'Informe um email válido.'
}
