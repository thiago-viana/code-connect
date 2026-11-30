import { useState, type SubmitEvent } from 'react'
import { Button } from '../../atoms/Button/Button.tsx'
import { Icon } from '../../atoms/Icon/Icon.tsx'
import { TextLink } from '../../atoms/TextLink/TextLink.tsx'
import { CheckboxField } from '../../molecules/CheckboxField/CheckboxField.tsx'
import { FormField } from '../../molecules/FormField/FormField.tsx'

export type LoginCredentials = {
  identifier: string
  password: string
  remember: boolean
}

type LoginFormProps = {
  onSubmit: (credentials: LoginCredentials) => void
}

type Errors = Partial<Record<'identifier' | 'password', string>>

export function LoginForm({ onSubmit }: LoginFormProps) {
  const [errors, setErrors] = useState<Errors>({})

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const identifier = String(data.get('identifier')).trim()
    const password = String(data.get('password'))

    const nextErrors: Errors = {}
    if (!identifier) nextErrors.identifier = 'Informe seu email ou usuário.'
    if (!password) nextErrors.password = 'Informe sua senha.'
    setErrors(nextErrors)

    const [firstInvalid] = Object.keys(nextErrors)
    if (firstInvalid) {
      form.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }

    onSubmit({ identifier, password, remember: data.has('remember') })
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className="flex flex-col gap-4">
        <FormField
          label="Email ou usuário"
          name="identifier"
          placeholder="usuario123"
          autoComplete="username"
          autoCapitalize="none"
          required
          error={errors.identifier}
        />
        <FormField
          label="Senha"
          name="password"
          type="password"
          placeholder="******"
          autoComplete="current-password"
          required
          error={errors.password}
        />
      </div>

      <div className="mt-2 flex items-center justify-between gap-4">
        <CheckboxField label="Lembrar-me" name="remember" defaultChecked />
        <TextLink to="/esqueci-a-senha">Esqueci a senha</TextLink>
      </div>

      <div className="mt-8">
        <Button type="submit">
          Login
          <Icon name="arrow-right" />
        </Button>
      </div>
    </form>
  )
}
