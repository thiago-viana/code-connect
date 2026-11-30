import { useId, type ComponentProps } from 'react'
import { Input } from '../../atoms/Input/Input.tsx'
import { Label } from '../../atoms/Label/Label.tsx'

type FormFieldProps = Omit<ComponentProps<typeof Input>, 'id'> & {
  label: string
  error?: string
}

export function FormField({ label, error, ...inputProps }: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        {...inputProps}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <p id={errorId} className="text-caption text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
