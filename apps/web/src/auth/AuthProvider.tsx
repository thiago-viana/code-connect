import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createToken, getCurrentUser } from '../api/auth.ts'
import { ApiError, SERVER_ERROR_MESSAGE } from '../api/client.ts'
import {
  AuthContext,
  type LoginInput,
  type SessionState,
  type WithTokenOptions,
} from './AuthContext.ts'
import { tokenStorage } from './tokenStorage.ts'

function initialSession(): SessionState {
  return { status: tokenStorage.read() ? 'loading' : 'anonymous' }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionState>(initialSession)
  // O token também fica em memória: o armazenamento pode estar bloqueado.
  const tokenRef = useRef<string | null>(null)

  // Confere o token guardado ao abrir a aplicação e a cada nova tentativa.
  useEffect(() => {
    if (session.status !== 'loading') return
    const token = tokenStorage.read()
    let cancelled = false

    async function restore() {
      if (!token) return setSession({ status: 'anonymous' })
      try {
        const user = await getCurrentUser(token)
        if (cancelled) return
        tokenRef.current = token
        setSession({ status: 'authenticated', user })
      } catch (error) {
        if (cancelled) return
        // Só o 401 invalida o token; uma falha de rede não desloga ninguém.
        if (error instanceof ApiError && error.status === 401) {
          tokenStorage.clear()
          setSession({ status: 'anonymous' })
        } else {
          setSession({
            status: 'error',
            message:
              error instanceof ApiError ? error.message : SERVER_ERROR_MESSAGE,
          })
        }
      }
    }

    void restore()
    return () => {
      cancelled = true
    }
  }, [session.status])

  async function login({ email, password, remember }: LoginInput) {
    const { accessToken } = await createToken({ email, password })
    const user = await getCurrentUser(accessToken)
    tokenStorage.save(accessToken, remember)
    tokenRef.current = accessToken
    setSession({ status: 'authenticated', user })
  }

  // A API não tem rota de logout: o token vale até expirar (1 hora).
  const logout = useCallback(() => {
    tokenStorage.clear()
    tokenRef.current = null
    setSession({ status: 'anonymous' })
  }, [])

  function retry() {
    setSession({ status: 'loading' })
  }

  const withToken = useCallback(
    async <Result,>(
      call: (token?: string) => Promise<Result>,
      { anonymousFallback = false }: WithTokenOptions = {},
    ) => {
      const token = tokenRef.current ?? undefined
      try {
        return await call(token)
      } catch (error) {
        if (!token || !(error instanceof ApiError) || error.status !== 401) {
          throw error
        }
        // A resposta pode ser de um token que já foi trocado.
        if (tokenRef.current === token) logout()
        if (anonymousFallback) return call()
        throw error
      }
    },
    [logout],
  )

  return (
    <AuthContext value={{ session, login, logout, retry, withToken }}>
      {children}
    </AuthContext>
  )
}
