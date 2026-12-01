import {
  useValidatedForm,
  type FormErrors,
} from '../../../hooks/useValidatedForm.ts'
import { validateEmail } from '../../../lib/email.ts'
import { Button } from '../../atoms/Button/Button.tsx'
import { Icon } from '../../atoms/Icon/Icon.tsx'
import { TextLink } from '../../atoms/TextLink/TextLink.tsx'
import { CheckboxField } from '../../molecules/CheckboxField/CheckboxField.tsx'
import { FormAlert } from '../../molecules/FormAlert/FormAlert.tsx'
import { FormField } from '../../molecules/FormField/FormField.tsx'

export type LoginCredentials = {
  email: string
  password: string
  remember: boolean
}

type LoginFormProps = {
  onSubmit: (credentials: LoginCredentials) => void | Promise<void>
}

function readCredentials(data: FormData): LoginCredentials {
  return {
    email: String(data.get('email')).trim(),
    password: String(data.get('password')),
    remember: data.has('remember'),
  }
}

function validate(data: FormData) {
  const { email, password } = readCredentials(data)
  const errors: FormErrors<'email' | 'password'> = {}

  const emailError = validateEmail(email)
  if (emailError) errors.email = emailError

  if (!password) errors.password = 'Informe sua senha.'
  return errors
}

export function LoginForm({ onSubmit }: LoginFormProps) {
  const { errors, formError, pending, handleSubmit } = useValidatedForm({
    validate,
    onValid: (data) => onSubmit(readCredentials(data)),
  })

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className="flex flex-col gap-4">
        <FormField
          label="Email"
          name="email"
          type="email"
          placeholder="Digite seu email"
          autoComplete="username"
          autoCapitalize="none"
          required
          error={errors.email}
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

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <CheckboxField label="Lembrar-me" name="remember" defaultChecked />
        <TextLink to="/esqueci-a-senha">Esqueci a senha</TextLink>
      </div>

      {formError && (
        <div className="mt-4">
          <FormAlert message={formError} />
        </div>
      )}

      <div className="mt-8">
        <Button type="submit" aria-disabled={pending || undefined}>
          {pending ? 'Entrando…' : 'Login'}
          <Icon name="arrow-right" size="sm" />
        </Button>
      </div>
    </form>
  )
}
