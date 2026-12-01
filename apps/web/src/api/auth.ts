import { ApiError, request } from './client.ts'

export type User = {
  id: string
  name: string
  email: string
  createdAt: string
}

export type Token = {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
}

type Credentials = { email: string; password: string }

export async function createUser({
  name,
  email,
  password,
}: Credentials & { name: string }): Promise<User> {
  try {
    return await request<User>('/v1/users', {
      method: 'POST',
      body: { name, email, password },
    })
  } catch (error) {
    // O conflito possível no cadastro é o email: o erro vai para o campo.
    if (error instanceof ApiError && error.status === 409) {
      throw new ApiError(409, error.message, { email: error.message })
    }
    throw error
  }
}

export function createToken({ email, password }: Credentials): Promise<Token> {
  return request<Token>('/v1/tokens', {
    method: 'POST',
    body: { email, password },
  })
}

export function getCurrentUser(token: string): Promise<User> {
  return request<User>('/v1/users/me', { token })
}
