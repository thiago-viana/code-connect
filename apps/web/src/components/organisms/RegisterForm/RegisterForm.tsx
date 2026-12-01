import {
  useValidatedForm,
  type FormErrors,
} from '../../../hooks/useValidatedForm.ts'
import { validateEmail } from '../../../lib/email.ts'
import { Button } from '../../atoms/Button/Button.tsx'
import { Icon } from '../../atoms/Icon/Icon.tsx'
import { CheckboxField } from '../../molecules/CheckboxField/CheckboxField.tsx'
import { FormAlert } from '../../molecules/FormAlert/FormAlert.tsx'
import { FormField } from '../../molecules/FormField/FormField.tsx'

// Os mesmos limites da API.
const PASSWORD_MIN_LENGTH = 8
const PASSWORD_MAX_LENGTH = 128

export type Registration = {
  name: string
  email: string
  password: string
  remember: boolean
}

type RegisterFormProps = {
  onSubmit: (registration: Registration) => void | Promise<void>
}

function readRegistration(data: FormData): Registration {
  return {
    name: String(data.get('name')).trim(),
    email: String(data.get('email')).trim(),
    password: String(data.get('password')),
    remember: data.has('remember'),
  }
}

function validate(data: FormData) {
  const { name, email, password } = readRegistration(data)
  const errors: FormErrors<'name' | 'email' | 'password'> = {}

  if (!name) errors.name = 'Informe seu nome.'

  const emailError = validateEmail(email)
  if (emailError) errors.email = emailError

  if (!password) errors.password = 'Informe sua senha.'
  else if (password.length < PASSWORD_MIN_LENGTH)
    errors.password = `A senha deve ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`
  else if (password.length > PASSWORD_MAX_LENGTH)
    errors.password = `A senha deve ter no máximo ${PASSWORD_MAX_LENGTH} caracteres.`

  return errors
}

export function RegisterForm({ onSubmit }: RegisterFormProps) {
  const { errors, formError, pending, handleSubmit } = useValidatedForm({
    validate,
    onValid: (data) => onSubmit(readRegistration(data)),
  })

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className="flex flex-col gap-4">
        <FormField
          label="Nome"
          name="name"
          placeholder="Nome completo"
          autoComplete="name"
          required
          error={errors.name}
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          placeholder="Digite seu email"
          autoComplete="email"
          autoCapitalize="none"
          required
          error={errors.email}
        />
        <FormField
          label="Senha"
          name="password"
          type="password"
          placeholder="******"
          autoComplete="new-password"
          required
          error={errors.password}
        />
      </div>

      <div className="mt-2">
        <CheckboxField label="Lembrar-me" name="remember" defaultChecked />
      </div>

      {formError && (
        <div className="mt-4">
          <FormAlert message={formError} />
        </div>
      )}

      <div className="mt-8">
        <Button type="submit" aria-disabled={pending || undefined}>
          {pending ? 'Cadastrando…' : 'Cadastrar'}
          <Icon name="arrow-right" size="sm" />
        </Button>
      </div>
    </form>
  )
}
