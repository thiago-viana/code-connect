import { Avatar } from '../../atoms/Avatar/Avatar.tsx'

type AuthorBadgeProps = {
  name: string
}

export function AuthorBadge({ name }: AuthorBadgeProps) {
  return (
    <p className="flex min-w-0 items-center gap-2 text-base font-semibold text-medium-gray">
      <Avatar name={name} />
      <span className="min-w-0 wrap-anywhere">
        <span className="sr-only">Autor: </span>
        {name}
      </span>
    </p>
  )
}
