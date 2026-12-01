const tones = {
  // `alert` é anunciado na hora; `status`, quando o leitor estiver livre.
  error: { role: 'alert', style: 'border-danger text-danger' },
  success: { role: 'status', style: 'border-highlight text-highlight' },
}

type FormAlertProps = {
  message: string
  tone?: keyof typeof tones
}

export function FormAlert({ message, tone = 'error' }: FormAlertProps) {
  return (
    <p
      role={tones[tone].role}
      className={`rounded border px-4 py-2 text-base ${tones[tone].style}`}
    >
      {message}
    </p>
  )
}
