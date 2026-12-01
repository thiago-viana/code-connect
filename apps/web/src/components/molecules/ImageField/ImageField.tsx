import { useEffect, useId, useRef, useState } from 'react'
import { IMAGE_TYPES } from '../../../lib/image.ts'
import { Icon } from '../../atoms/Icon/Icon.tsx'

type ImageFieldProps = {
  name: string
  label: string
  error?: string
  /** O arquivo escolhido, ou `null` ao remover ou limpar o formulário. */
  onChange: (file: File | null) => void
}

/** Escolha de uma imagem, com prévia. */
export function ImageField({ name, label, error, onChange }: ImageFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const input = useRef<HTMLInputElement>(null)
  const [selected, setSelected] = useState<{ name: string; url: string }>()

  // Libera a prévia anterior da memória.
  useEffect(() => {
    if (!selected) return
    return () => URL.revokeObjectURL(selected.url)
  }, [selected])

  // O `reset` do formulário limpa o campo, mas não avisa por `change`.
  useEffect(() => {
    const form = input.current?.form
    const clear = () => {
      setSelected(undefined)
      onChange(null)
    }
    form?.addEventListener('reset', clear)
    return () => form?.removeEventListener('reset', clear)
  }, [onChange])

  function handleChange() {
    const file = input.current?.files?.[0]
    setSelected(
      file ? { name: file.name, url: URL.createObjectURL(file) } : undefined,
    )
    onChange(file ?? null)
  }

  function remove() {
    if (input.current) input.current.value = ''
    setSelected(undefined)
    onChange(null)
    input.current?.focus()
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="h-80 rounded-lg bg-medium-gray px-4 py-6">
        <img
          src={selected?.url ?? '/post-placeholder.webp'}
          width={454}
          height={272}
          alt={selected ? 'Prévia da imagem escolhida' : ''}
          className="size-full rounded-lg object-cover shadow-editor"
        />
      </div>

      <div className="flex flex-col gap-2">
        <input
          ref={input}
          id={id}
          name={name}
          type="file"
          accept={IMAGE_TYPES.join(',')}
          onChange={handleChange}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="peer sr-only"
        />
        <label
          htmlFor={id}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-medium-gray px-4 py-3 text-lg font-semibold text-medium-gray outline-offset-2 peer-focus-visible:outline-2 peer-focus-visible:outline-highlight peer-aria-invalid:border-danger hover:text-offwhite"
        >
          {label}
          <Icon name="upload" />
        </label>

        {selected && (
          <p className="flex items-center gap-2 text-base text-medium-gray">
            <span className="min-w-0 wrap-anywhere">{selected.name}</span>
            <button
              type="button"
              onClick={remove}
              aria-label="Remover imagem"
              className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded outline-offset-2 focus-visible:outline-2 focus-visible:outline-highlight hover:text-offwhite"
            >
              <Icon name="close" size="xs" />
            </button>
          </p>
        )}
        {error && (
          <p id={errorId} className="text-xs text-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
