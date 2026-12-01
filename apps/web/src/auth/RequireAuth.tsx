import { Navigate, Outlet, useLocation } from 'react-router'
import { SessionStatus } from '../components/organisms/SessionStatus/SessionStatus.tsx'
import { useAuth } from './useAuth.ts'

// Rotas que exigem login.
export function RequireAuth() {
  const { session, logout, retry } = useAuth()
  const { pathname, search } = useLocation()

  switch (session.status) {
    case 'loading':
      return <SessionStatus />
    case 'error':
      return (
        <SessionStatus
          error={session.message}
          onRetry={retry}
          onLogout={logout}
        />
      )
    case 'anonymous':
      // O `from` faz o login voltar para a página pedida.
      return <Navigate to="/login" replace state={{ from: pathname + search }} />
    case 'authenticated':
      return <Outlet />
  }
}
