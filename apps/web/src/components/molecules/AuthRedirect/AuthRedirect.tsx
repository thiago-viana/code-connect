import type { ComponentProps } from 'react'
import { Icon } from '../../atoms/Icon/Icon.tsx'
import { TextLink } from '../../atoms/TextLink/TextLink.tsx'

type AuthRedirectProps = {
  question: string
  linkText: string
  to: string
  icon: ComponentProps<typeof Icon>['name']
}

export function AuthRedirect({
  question,
  linkText,
  to,
  icon,
}: AuthRedirectProps) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <p className="text-body">{question}</p>
      <TextLink to={to} variant="highlight">
        {linkText}
        <Icon name={icon} />
      </TextLink>
    </div>
  )
}
