import type { ComponentProps } from 'react'

const variants = {
  field: 'text-lg',
  inline: 'cursor-pointer text-base text-medium-gray',
}

type LabelProps = Omit<ComponentProps<'label'>, 'className'> & {
  htmlFor: string
  variant?: keyof typeof variants
}

export function Label({ variant = 'field', ...props }: LabelProps) {
  return <label {...props} className={variants[variant]} />
}
