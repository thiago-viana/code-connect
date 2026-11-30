import { useId, type ComponentProps } from 'react'
import { Checkbox } from '../../atoms/Checkbox/Checkbox.tsx'
import { Label } from '../../atoms/Label/Label.tsx'

type CheckboxFieldProps = Omit<ComponentProps<typeof Checkbox>, 'id'> & {
  label: string
}

export function CheckboxField({ label, ...checkboxProps }: CheckboxFieldProps) {
  const id = useId()

  return (
    <div className="flex items-center gap-2">
      <Checkbox {...checkboxProps} id={id} />
      <Label htmlFor={id} variant="inline">
        {label}
      </Label>
    </div>
  )
}
