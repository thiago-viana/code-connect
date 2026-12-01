import { Link, useLocation } from 'react-router'
import { NavItem } from '../../molecules/NavItem/NavItem.tsx'
import { TextLink } from '../../atoms/TextLink/TextLink.tsx'

export type SideMenuProps = {
  authenticated: boolean
  onLogout: () => void
  /** O item da página atual. */
  current?: 'feed'
}

// Um só HTML para as três larguras. A partir de `lg` é a coluna lateral; abaixo,
// o logo e "Publicar" ficam no topo e a navegação, na base da janela, fixa
// quando há altura para isso.
export function SideMenu({ authenticated, onLogout, current }: SideMenuProps) {
  const { pathname, search } = useLocation()

  return (
    <div className="flex flex-col items-center gap-10 md:flex-row md:justify-between lg:w-44.25 lg:shrink-0 lg:flex-col lg:justify-start lg:rounded-lg lg:bg-dark-gray lg:px-4 lg:py-10">
      <Link
        to="/"
        className="rounded outline-offset-4 focus-visible:outline-2 focus-visible:outline-highlight lg:mb-10"
      >
        <img
          src="/logo.svg"
          width={128}
          height={40}
          alt="Code Connect: ir para o feed"
        />
      </Link>

      <div className="lg:w-full lg:*:w-full">
        <TextLink to="/publicar" variant="outline">
          Publicar
        </TextLink>
      </div>

      <nav
        aria-label="Principal"
        className="order-last w-full rounded-lg bg-dark-gray px-4 py-6 max-lg:tall:fixed max-lg:tall:inset-x-0 max-lg:tall:bottom-0 max-lg:tall:z-20 md:px-15 md:py-8 lg:bg-transparent lg:p-0"
      >
        <ul className="flex flex-wrap items-start justify-between gap-y-2 lg:flex-col lg:items-center lg:gap-10">
          <li>
            <NavItem
              icon="feed"
              label="Feed"
              to="/"
              active={current === 'feed'}
            />
          </li>
          {authenticated && (
            <li>
              <NavItem icon="account" label="Perfil" to="/perfil" />
            </li>
          )}
          <li>
            <NavItem icon="info" label="Sobre nós" to="/sobre" />
          </li>
          <li>
            {authenticated ? (
              <NavItem icon="logout" label="Sair" onClick={onLogout} />
            ) : (
              <NavItem
                icon="login"
                label="Login"
                to="/login"
                state={{ from: pathname + search }}
              />
            )}
          </li>
        </ul>
      </nav>
    </div>
  )
}
