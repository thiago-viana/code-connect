import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Tag } from '../../atoms/Tag/Tag.tsx'
import { FormField } from '../FormField/FormField.tsx'

type TagsFieldProps = {
  /** Nome do campo de digitação; cada tag vai também em `entryName`. */
  name: string
  entryName: string
  label: string
  error?: string
}

/** Lista de tags: Enter ou vírgula acrescentam a digitada. */
export function TagsField({ name, entryName, label, error }: TagsFieldProps) {
  const [tags, setTags] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const container = useRef<HTMLDivElement>(null)

  // O `reset` do formulário não alcança o estado do React.
  useEffect(() => {
    const form = container.current?.closest('form')
    const clear = () => {
      setTags([])
      setDraft('')
    }
    form?.addEventListener('reset', clear)
    return () => form?.removeEventListener('reset', clear)
  }, [])

  function add(values: string[]) {
    setTags((current) => {
      const next = [...current]
      for (const value of values) {
        const tag = value.trim()
        const repeated = next.some((t) => t.toLowerCase() === tag.toLowerCase())
        if (tag && !repeated) next.push(tag)
      }
      return next
    })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Enter sem texto envia o formulário, como nos outros campos.
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
    if (!draft.trim()) return
    event.preventDefault()
    add([draft])
    setDraft('')
  }

  function handleChange(value: string) {
    const parts = value.split(',')
    // A vírgula fecha as tags que vieram antes dela.
    add(parts.slice(0, -1))
    setDraft(parts.at(-1) ?? '')
  }

  function remove(tag: string) {
    setTags((current) => current.filter((item) => item !== tag))
    container.current?.querySelector('input')?.focus()
  }

  return (
    <div ref={container} className="flex flex-col gap-4">
      <FormField
        label={label}
        name={name}
        value={draft}
        onChange={(event) => handleChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Digite e tecle Enter"
        autoComplete="off"
        error={error}
      />
      {tags.length > 0 && (
        <ul aria-label="Tags escolhidas" className="flex flex-wrap gap-4">
          {tags.map((tag) => (
            <li key={tag}>
              <Tag label={tag} onRemove={() => remove(tag)} />
              <input type="hidden" name={entryName} value={tag} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
