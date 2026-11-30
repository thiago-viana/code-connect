import { Divider } from '../../atoms/Divider/Divider.tsx'
import { SocialButton } from '../../molecules/SocialButton/SocialButton.tsx'

const providers = [
  { id: 'github', name: 'Github', logo: '/Github.png' },
  { id: 'google', name: 'Gmail', logo: '/Google.png' },
] as const

export type SocialProvider = (typeof providers)[number]['id']

type SocialLoginProps = {
  onSelect: (provider: SocialProvider) => void
}

export function SocialLogin({ onSelect }: SocialLoginProps) {
  return (
    <div className="-mx-3.5 flex flex-col gap-2">
      <Divider label="ou entre com outras contas" />
      <ul className="flex justify-center gap-5">
        {providers.map(({ id, name, logo }) => (
          <li key={id}>
            <SocialButton name={name} logo={logo} onClick={() => onSelect(id)} />
          </li>
        ))}
      </ul>
    </div>
  )
}
