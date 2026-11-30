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
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden text-highlight peer-checked:block"
      >
        <path d="m6 12.5 4 4 8-9" />
      </svg>
    </span>
  )
}
