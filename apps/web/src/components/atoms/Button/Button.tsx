import type { ComponentProps } from 'react'

const variants = {
  primary:
    'bg-highlight text-petrol hover:brightness-110 focus-visible:outline-offwhite',
  outline:
    'border border-highlight text-highlight hover:bg-highlight/10 focus-visible:outline-highlight',
  neutral:
    'border border-medium-gray text-medium-gray hover:text-offwhite focus-visible:outline-highlight',
}

type ButtonProps = Omit<ComponentProps<'button'>, 'className'> & {
  variant?: keyof typeof variants
}

export function Button({
  type = 'button',
  variant = 'primary',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 text-lg font-semibold outline-offset-2 focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-progress aria-disabled:opacity-60 ${variants[variant]}`}
    />
  )
}
