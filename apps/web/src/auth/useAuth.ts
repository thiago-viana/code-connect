import { useContext } from 'react'
import { AuthContext } from './AuthContext.ts'

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth precisa estar dentro de AuthProvider')
  return auth
}
