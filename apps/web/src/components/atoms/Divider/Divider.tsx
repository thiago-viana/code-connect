type DividerProps = {
  label: string
}

export function Divider({ label }: DividerProps) {
  const line = <span aria-hidden="true" className="h-px max-w-14 flex-1 bg-medium-gray" />

  return (
    <div className="flex items-center justify-center gap-4">
      {line}
      <p className="text-center text-body">{label}</p>
      {line}
    </div>
  )
}
