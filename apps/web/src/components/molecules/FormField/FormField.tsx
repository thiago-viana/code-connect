import { useId, type ComponentProps } from 'react'
import { Input } from '../../atoms/Input/Input.tsx'
import { Label } from '../../atoms/Label/Label.tsx'
import { Textarea } from '../../atoms/Textarea/Textarea.tsx'

type CommonProps = {
  label: string
  error?: string
}

type FormFieldProps = CommonProps &
  (
    | ({ multiline?: false } & Omit<ComponentProps<typeof Input>, 'id'>)
    | ({ multiline: true } & Omit<ComponentProps<typeof Textarea>, 'id'>)
  )

export function FormField({ label, error, ...fieldProps }: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const accessibility = {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
  }

  function renderControl() {
    if (fieldProps.multiline) {
      const { multiline: _, ...textareaProps } = fieldProps
      return <Textarea {...textareaProps} {...accessibility} />
    }
    const { multiline: _, ...inputProps } = fieldProps
    return <Input {...inputProps} {...accessibility} />
  }

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {renderControl()}
      {error && (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
