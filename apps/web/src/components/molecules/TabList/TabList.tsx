type TabListProps<Value extends string> = {
  /** Nome do grupo para leitores de tela. */
  label: string
  options: { value: Value; label: string }[]
  value: Value
  onChange: (value: Value) => void
}

// Botões com `aria-pressed`, e não o padrão ARIA de abas: eles só trocam a
// ordem da mesma lista.
export function TabList<Value extends string>({
  label,
  options,
  value,
  onChange,
}: TabListProps<Value>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap justify-center gap-6"
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`cursor-pointer rounded-sm px-1 text-xl outline-offset-2 focus-visible:outline-2 focus-visible:outline-highlight ${active ? 'font-semibold text-highlight underline underline-offset-4' : 'text-medium-gray hover:text-offwhite'}`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
