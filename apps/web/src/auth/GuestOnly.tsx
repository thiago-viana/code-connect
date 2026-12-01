import { Navigate, Outlet, useLocation } from 'react-router'
import { SessionStatus } from '../components/organisms/SessionStatus/SessionStatus.tsx'
import { returnPath } from './returnPath.ts'
import { useAuth } from './useAuth.ts'

// Login e cadastro: quem já entrou vai para o feed, ou volta à página de onde
// veio. É este redirecionamento que leva o usuário adiante depois do login.
export function GuestOnly() {
  const { session, logout, retry } = useAuth()
  const { state } = useLocation()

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
    case 'authenticated':
      return <Navigate to={returnPath(state)} replace />
    case 'anonymous':
      return <Outlet />
  }
}
