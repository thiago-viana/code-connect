import { useRef } from 'react'
import { useValidatedForm, type FormErrors } from '../../../hooks/useValidatedForm.ts'
import { Button } from '../../atoms/Button/Button.tsx'
import { FormAlert } from '../../molecules/FormAlert/FormAlert.tsx'
import { FormField } from '../../molecules/FormField/FormField.tsx'

// O mesmo limite da API.
const MAX_LENGTH = 1000

type CommentFormProps = {
  label: string
  submitLabel: string
  autoFocus?: boolean
  onSubmit: (text: string) => Promise<void>
}

const readText = (data: FormData) => String(data.get('text')).trim()

function validate(data: FormData) {
  const text = readText(data)
  const errors: FormErrors<'text'> = {}

  if (!text) errors.text = 'Escreva seu comentário.'
  else if (text.length > MAX_LENGTH)
    errors.text = `O comentário deve ter no máximo ${MAX_LENGTH} caracteres.`

  return errors
}

// Fica numa caixa escura: sobre o painel cinza, o rótulo, o erro e o foco não
// teriam contraste suficiente.
export function CommentForm({
  label,
  submitLabel,
  autoFocus,
  onSubmit,
}: CommentFormProps) {
  const form = useRef<HTMLFormElement>(null)
  const { errors, formError, pending, handleSubmit } = useValidatedForm({
    validate,
    onValid: async (data) => {
      await onSubmit(readText(data))
      form.current?.reset()
    },
  })

  return (
    <form
      ref={form}
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-lg bg-dark-gray p-4 text-offwhite"
    >
      <FormField
        multiline
        label={label}
        name="text"
        rows={3}
        autoFocus={autoFocus}
        required
        error={errors.text}
      />
      {formError && <FormAlert message={formError} />}
      <div className="w-full self-end sm:w-48">
        <Button type="submit" aria-disabled={pending || undefined}>
          {pending ? 'Enviando…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
