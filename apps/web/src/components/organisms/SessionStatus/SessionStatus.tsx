import { Button } from '../../atoms/Button/Button.tsx'
import { FormAlert } from '../../molecules/FormAlert/FormAlert.tsx'
import { CardTemplate } from '../../templates/CardTemplate/CardTemplate.tsx'

type SessionStatusProps =
  | { error?: undefined }
  | { error: string; onRetry: () => void; onLogout: () => void }

// Mostrado enquanto o token guardado é conferido, ou quando isso falha.
export function SessionStatus(props: SessionStatusProps) {
  if (props.error === undefined) {
    return (
      <CardTemplate title="Carregando…">
        <p role="status">Conferindo sua sessão.</p>
      </CardTemplate>
    )
  }

  return (
    <CardTemplate title="Não foi possível abrir sua sessão">
      <FormAlert message={props.error} />
      <Button onClick={props.onRetry}>Tentar novamente</Button>
      <Button onClick={props.onLogout}>Sair</Button>
    </CardTemplate>
  )
}
