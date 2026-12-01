import { Link } from 'react-router'
import { Icon, type IconName } from '../../atoms/Icon/Icon.tsx'

const base =
  'flex cursor-pointer flex-col items-center gap-2 rounded px-1 py-2 text-center text-lg outline-offset-2 hover:text-offwhite focus-visible:outline-2 focus-visible:outline-highlight sm:px-4 md:text-xl'

type NavItemProps = {
  icon: IconName
  label: string
} & (
  | { to: string; state?: unknown; active?: boolean; onClick?: undefined }
  | { to?: undefined; onClick: () => void }
)

export function NavItem({ icon, label, ...props }: NavItemProps) {
  const content = (
    <>
      <Icon name={icon} size="lg" />
      {label}
    </>
  )

  if (props.to === undefined) {
    return (
      <button
        type="button"
        onClick={props.onClick}
        className={`${base} text-medium-gray`}
      >
        {content}
      </button>
    )
  }

  return (
    <Link
      to={props.to}
      state={props.state}
      aria-current={props.active ? 'page' : undefined}
      className={`${base} ${props.active ? 'text-white' : 'text-medium-gray'}`}
    >
      {content}
    </Link>
  )
}
