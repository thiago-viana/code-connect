import type { ComponentProps } from 'react'

export function Input(props: Omit<ComponentProps<'input'>, 'className'>) {
  return (
    <input
      {...props}
      className="w-full rounded bg-medium-gray px-4 py-2 text-base text-dark-gray outline-offset-2 placeholder:text-dark-gray focus-visible:outline-2 focus-visible:outline-highlight aria-invalid:inset-ring-2 aria-invalid:inset-ring-danger"
    />
  )
}
