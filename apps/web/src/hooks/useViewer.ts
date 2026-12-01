import { useAuth } from '../auth/useAuth.ts'

/** Quem está vendo uma página pública. */
export function useViewer() {
  const { session } = useAuth()
  return {
    /** Falso enquanto o token guardado é conferido. */
    ready: session.status !== 'loading',
    user: session.status === 'authenticated' ? session.user : null,
  }
}
