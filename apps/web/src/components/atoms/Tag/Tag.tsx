import { Icon } from '../Icon/Icon.tsx'

const base =
  'inline-flex items-center gap-2.5 rounded px-2 py-1 text-left text-lg text-dark-gray wrap-anywhere'
const interactive =
  'cursor-pointer outline-offset-2 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-highlight'

type TagProps = {
  label: string
  /** Vira um botão que escolhe a tag. */
  onSelect?: () => void
  /** Vira um botão, com "×", que a remove. */
  onRemove?: () => void
}

export function Tag({ label, onSelect, onRemove }: TagProps) {
  if (onRemove) {
    return (
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remover ${label}`}
        className={`${base} ${interactive} bg-medium-gray`}
      >
        {label}
        <Icon name="close" size="xs" />
      </button>
    )
  }

  if (onSelect) {
    return (
      <button
        type="button"
        onClick={onSelect}
        className={`${base} ${interactive} bg-light-gray`}
      >
        {label}
      </button>
    )
  }

  return <span className={`${base} bg-light-gray`}>{label}</span>
}
