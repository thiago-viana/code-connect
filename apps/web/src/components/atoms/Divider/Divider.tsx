type DividerProps = {
  label: string
}

export function Divider({ label }: DividerProps) {
  const line = <span aria-hidden="true" className="h-px flex-1 bg-medium-gray" />

  return (
    <div className="flex items-center justify-center gap-4">
      {line}
      <p className="text-center text-base">{label}</p>
      {line}
    </div>
  )
}
