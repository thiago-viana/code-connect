import type { ComponentProps } from 'react'

const variants = {
  muted:
    'text-lg text-medium-gray hover:text-offwhite focus-visible:outline-highlight',
  // Sobre o painel cinza: o verde não teria contraste suficiente no foco.
  panel:
    'text-base font-semibold text-dark-gray hover:underline focus-visible:outline-dark-gray',
  thread:
    'gap-2 text-xs text-dark-gray before:h-px before:w-8 before:bg-dark-gray hover:underline focus-visible:outline-dark-gray',
}

type TextButtonProps = Omit<ComponentProps<'button'>, 'className'> & {
  variant?: keyof typeof variants
}

export function TextButton({
  type = 'button',
  variant = 'muted',
  ...props
}: TextButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex min-h-6 cursor-pointer items-center rounded-sm outline-offset-2 focus-visible:outline-2 ${variants[variant]}`}
    />
  )
}
