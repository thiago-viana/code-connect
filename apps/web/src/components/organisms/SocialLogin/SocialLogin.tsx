import { Divider } from '../../atoms/Divider/Divider.tsx'
import { SocialButton } from '../../molecules/SocialButton/SocialButton.tsx'

const providers = [
  {
    id: 'github',
    name: 'Github',
    logo: { src: '/Github.png', width: 33, height: 32 },
  },
  {
    id: 'google',
    name: 'Gmail',
    logo: { src: '/Google.png', width: 28, height: 28 },
  },
] as const

export type SocialProvider = (typeof providers)[number]['id']

type SocialLoginProps = {
  onSelect: (provider: SocialProvider) => void
}

export function SocialLogin({ onSelect }: SocialLoginProps) {
  return (
    <div className="flex flex-col gap-2">
      <Divider label="ou entre com outras contas" />
      <ul className="flex items-center justify-center gap-6">
        {providers.map(({ id, name, logo }) => (
          <li key={id}>
            <SocialButton name={name} logo={logo} onClick={() => onSelect(id)} />
          </li>
        ))}
      </ul>
    </div>
  )
}
