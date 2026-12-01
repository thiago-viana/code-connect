import type { ComponentProps } from 'react'
import { Link } from 'react-router'

const variants = {
  underline: 'text-base underline underline-offset-2',
  highlight:
    'inline-flex min-h-9 items-center gap-3 text-lg text-highlight',
  outline:
    'inline-flex items-center justify-center rounded-lg border border-highlight px-7 py-3 text-xl text-highlight hover:bg-highlight/10',
}

type TextLinkProps = Omit<ComponentProps<typeof Link>, 'className'> & {
  variant?: keyof typeof variants
}

export function TextLink({ variant = 'underline', ...props }: TextLinkProps) {
  return (
    <Link
      {...props}
      className={`rounded-sm outline-offset-2 hover:brightness-125 focus-visible:outline-2 focus-visible:outline-highlight ${variants[variant]}`}
    />
  )
}
