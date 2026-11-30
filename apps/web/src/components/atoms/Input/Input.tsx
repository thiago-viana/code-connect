import type { ComponentProps } from 'react'

export function Input(props: Omit<ComponentProps<'input'>, 'className'>) {
  return (
    <input
      {...props}
      className="h-10 w-full rounded bg-medium-gray px-4 text-body text-graphite outline-offset-2 placeholder:text-graphite focus-visible:outline-2 focus-visible:outline-highlight aria-invalid:border-2 aria-invalid:border-danger"
    />
  )
}
