import { Link } from 'react-router'
import { Icon, type IconName } from '../../atoms/Icon/Icon.tsx'

const base =
  'flex min-w-8 cursor-pointer flex-col items-center rounded text-base outline-offset-2 hover:text-offwhite focus-visible:outline-2 focus-visible:outline-highlight'

type PostActionProps = {
  icon: IconName
  /** O que o botão faz; é lido junto do número. */
  label: string
  count: number
} & (
  | { to: string; onClick?: undefined; pressed?: undefined }
  | { to?: undefined; onClick: () => void; pressed?: boolean }
)

export function PostAction({ icon, label, count, ...props }: PostActionProps) {
  // O nome é o rótulo seguido do número visível ("Curtir 3"), como pede a
  // WCAG 2.5.3: o texto visível faz parte do nome.
  const content = (
    <>
      <Icon name={icon} />
      <span className="sr-only">{label}</span>{' '}
      <span>{count}</span>
    </>
  )

  if (props.to !== undefined) {
    return (
      <Link
        to={props.to}
        className={`${base} text-medium-gray`}
      >
        {content}
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={props.onClick}
      aria-pressed={props.pressed}
      className={`${base} ${props.pressed ? 'text-highlight' : 'text-medium-gray'}`}
    >
      {content}
    </button>
  )
}
