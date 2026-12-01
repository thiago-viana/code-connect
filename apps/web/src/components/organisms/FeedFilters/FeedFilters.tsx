import { Tag } from '../../atoms/Tag/Tag.tsx'
import { TextButton } from '../../atoms/TextButton/TextButton.tsx'
import { SearchField } from '../../molecules/SearchField/SearchField.tsx'

// O mesmo limite da API.
const MAX_TERMS = 10

type FeedFiltersProps = {
  /** As buscas em uso. Todas precisam casar. */
  terms: string[]
  /** Tags oferecidas como atalho de busca. */
  suggestions: string[]
  onChange: (terms: string[]) => void
}

const includes = (terms: string[], term: string) =>
  terms.some((item) => item.toLowerCase() === term.toLowerCase())

export function FeedFilters({ terms, suggestions, onChange }: FeedFiltersProps) {
  const available = suggestions.filter((tag) => !includes(terms, tag))

  function add(term: string) {
    if (includes(terms, term)) return
    onChange([...terms, term].slice(-MAX_TERMS))
  }

  return (
    <div className="flex flex-col gap-4">
      <SearchField onSearch={add} />

      {(terms.length > 0 || available.length > 0) && (
        <div className="flex flex-col items-center gap-2 md:flex-row md:items-start md:justify-between md:gap-6">
          <ul
            aria-label="Filtros"
            className="flex flex-wrap gap-2 self-stretch md:gap-6 md:self-auto"
          >
            {terms.map((term) => (
              <li key={`ativo-${term}`}>
                <Tag
                  label={term}
                  onRemove={() => onChange(terms.filter((t) => t !== term))}
                />
              </li>
            ))}
            {available.map((tag) => (
              <li key={`sugestao-${tag}`}>
                <Tag label={tag} onSelect={() => add(tag)} />
              </li>
            ))}
          </ul>
          {terms.length > 0 && (
            <div className="shrink-0">
              <TextButton onClick={() => onChange([])}>Limpar tudo</TextButton>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
