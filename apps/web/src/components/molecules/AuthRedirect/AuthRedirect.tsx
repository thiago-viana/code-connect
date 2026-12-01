import type { ComponentProps } from 'react'
import { Icon } from '../../atoms/Icon/Icon.tsx'
import { TextLink } from '../../atoms/TextLink/TextLink.tsx'

const layouts = {
  stacked: {
    container: 'flex flex-col items-center gap-2 text-center',
    question: 'text-base',
  },
  inline: {
    container: 'flex flex-col items-start md:flex-row md:items-center md:gap-2',
    question: 'text-lg',
  },
}

type AuthRedirectProps = {
  question: string
  linkText: string
  to: string
  icon: ComponentProps<typeof Icon>['name']
  layout?: keyof typeof layouts
}

export function AuthRedirect({
  question,
  linkText,
  to,
  icon,
  layout = 'stacked',
}: AuthRedirectProps) {
  return (
    <div className={layouts[layout].container}>
      <p className={layouts[layout].question}>{question}</p>
      <TextLink to={to} variant="highlight">
        {linkText}
        <Icon name={icon} />
      </TextLink>
    </div>
  )
}
