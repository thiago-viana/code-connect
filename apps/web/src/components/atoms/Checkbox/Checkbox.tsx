import type { ComponentProps } from 'react'

type CheckboxProps = Omit<ComponentProps<'input'>, 'className' | 'type'>

export function Checkbox(props: CheckboxProps) {
  return (
    <span className="relative inline-flex size-6 shrink-0">
      <input
        {...props}
        type="checkbox"
        className="peer size-6 cursor-pointer appearance-none rounded border-2 border-medium-gray outline-offset-2 focus-visible:outline-2 focus-visible:outline-highlight"
      />
      <img
        src="/check.svg"
        alt=""
        className="pointer-events-none absolute inset-0 m-auto hidden peer-checked:block"
      />
    </span>
  )
}
