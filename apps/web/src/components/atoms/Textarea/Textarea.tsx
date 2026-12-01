import type { ComponentProps } from 'react'

type TextareaProps = Omit<ComponentProps<'textarea'>, 'className'> & {
  /** Fonte monoespaçada, para trechos de código. */
  monospace?: boolean
}

export function Textarea({ monospace, rows = 5, ...props }: TextareaProps) {
  return (
    <textarea
      {...props}
      rows={rows}
      className={`w-full resize-y rounded bg-medium-gray px-4 py-2 text-base text-dark-gray outline-offset-2 placeholder:text-dark-gray focus-visible:outline-2 focus-visible:outline-highlight aria-invalid:inset-ring-2 aria-invalid:inset-ring-danger ${monospace ? 'font-mono' : ''}`}
    />
  )
}
