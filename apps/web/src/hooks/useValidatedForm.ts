import { useRef, useState, type SubmitEvent } from 'react'
import { flushSync } from 'react-dom'
import { ApiError, SERVER_ERROR_MESSAGE } from '../api/client.ts'

export type FormErrors<Field extends string> = Partial<Record<Field, string>>

type Options<Field extends string> = {
  // As chaves devem seguir a ordem dos campos: o primeiro erro recebe o foco.
  validate: (data: FormData) => FormErrors<Field>
  onValid: (data: FormData) => void | Promise<void>
}

export function useValidatedForm<Field extends string>({
  validate,
  onValid,
}: Options<Field>) {
  const [errors, setErrors] = useState<FormErrors<Field>>({})
  const [formError, setFormError] = useState<string>()
  const [pending, setPending] = useState(false)
  // O estado só muda no próximo render; a ref barra o duplo envio na hora.
  const submitting = useRef(false)

  function showErrors(form: HTMLFormElement, nextErrors: FormErrors<Field>) {
    // Renderiza antes do foco, para o leitor de tela já encontrar o erro.
    flushSync(() => setErrors(nextErrors))
    const [firstInvalid] = Object.keys(nextErrors)
    form.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus()
  }

  // Erros da API vão para os campos que existem no formulário; o resto vira
  // um erro geral.
  function showSubmitError(form: HTMLFormElement, error: unknown) {
    if (!(error instanceof ApiError)) {
      setFormError(SERVER_ERROR_MESSAGE)
      return
    }
    const fieldErrors = Object.fromEntries(
      Object.entries(error.fieldErrors).filter(([name]) =>
        form.querySelector(`[name="${name}"]`),
      ),
    ) as FormErrors<Field>

    if (Object.keys(fieldErrors).length > 0) showErrors(form, fieldErrors)
    else setFormError(error.message)
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return

    const form = event.currentTarget
    const data = new FormData(form)
    setFormError(undefined)

    const nextErrors = validate(data)
    if (Object.keys(nextErrors).length > 0) {
      showErrors(form, nextErrors)
      return
    }
    setErrors({})

    submitting.current = true
    setPending(true)
    try {
      await onValid(data)
    } catch (error) {
      showSubmitError(form, error)
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  return { errors, formError, pending, handleSubmit }
}
