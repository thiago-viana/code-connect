import { createContext } from 'react'
import type { User } from '../api/auth.ts'

export type SessionState =
  | { status: 'loading' }
  | { status: 'authenticated'; user: User }
  | { status: 'anonymous' }
  // Há um token, mas não foi possível conferi-lo.
  | { status: 'error'; message: string }

export type LoginInput = { email: string; password: string; remember: boolean }

export type WithTokenOptions = {
  /** Com o token recusado, repete a chamada como visitante. */
  anonymousFallback?: boolean
}

export type WithToken = <Result>(
  call: (token?: string) => Promise<Result>,
  options?: WithTokenOptions,
) => Promise<Result>

export type AuthContextValue = {
  session: SessionState
  login: (input: LoginInput) => Promise<void>
  logout: () => void
  retry: () => void
  /** Chama a API com o token da sessão; um 401 a encerra. Estável. */
  withToken: WithToken
}

export const AuthContext = createContext<AuthContextValue | null>(null)
