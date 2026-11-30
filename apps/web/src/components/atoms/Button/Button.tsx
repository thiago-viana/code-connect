import type { ComponentProps } from 'react'

type ButtonProps = Omit<ComponentProps<'button'>, 'className'>

export function Button({ type = 'button', ...props }: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className="flex h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-highlight text-lg font-semibold text-petrol outline-offset-2 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offwhite disabled:cursor-not-allowed disabled:opacity-60"
    />
  )
}
