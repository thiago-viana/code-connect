import { useId, type SubmitEvent } from 'react'
import { Icon } from '../../atoms/Icon/Icon.tsx'

type SearchFieldProps = {
  onSearch: (term: string) => void
}

export function SearchField({ onSearch }: SearchFieldProps) {
  const id = useId()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const term = String(new FormData(form).get('q')).trim()
    if (!term) return
    form.reset()
    onSearch(term)
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="relative">
      <label htmlFor={id} className="sr-only">
        Buscar posts
      </label>
      {/* O campo é a caixa inteira: a borda e o foco o delimitam. */}
      <input
        id={id}
        name="q"
        type="search"
        maxLength={100}
        autoComplete="off"
        placeholder="Digite o que você procura"
        className="w-full rounded border border-medium-gray bg-dark-gray py-2 pr-4 pl-14 text-base text-offwhite outline-offset-2 placeholder:text-light-gray focus-visible:outline-2 focus-visible:outline-highlight md:text-xl"
      />
      <button
        type="submit"
        aria-label="Buscar"
        className="absolute top-1/2 left-3 -translate-y-1/2 cursor-pointer rounded text-light-gray outline-offset-2 hover:text-offwhite focus-visible:outline-2 focus-visible:outline-highlight"
      >
        <Icon name="search" size="lg" />
      </button>
    </form>
  )
}
