import { useAuth } from '../auth/useAuth.ts'
import { Button } from '../components/atoms/Button/Button.tsx'
import { FormAlert } from '../components/molecules/FormAlert/FormAlert.tsx'

/** O que as páginas com o menu passam ao `AppTemplate`. */
export function useAppMenu() {
  const { session, logout, retry } = useAuth()

  const notice =
    session.status === 'error' ? (
      <div className="flex flex-col gap-2">
        <FormAlert
          message={`Não foi possível abrir sua sessão. ${session.message}`}
        />
        <div className="w-full max-w-xs">
          <Button variant="outline" onClick={retry}>
            Tentar novamente
          </Button>
        </div>
      </div>
    ) : undefined

  return {
    menu: {
      authenticated: session.status === 'authenticated',
      onLogout: logout,
    },
    notice,
  }
}
