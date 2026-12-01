import type { ReactNode } from 'react'
import {
  SideMenu,
  type SideMenuProps,
} from '../../organisms/SideMenu/SideMenu.tsx'

type AppTemplateProps = {
  menu: SideMenuProps
  /** Aviso que vale para a página toda. */
  notice?: ReactNode
  children: ReactNode
}

// Layout do feed, do detalhe e da publicação: menu e conteúdo, em até 1200px.
export function AppTemplate({ menu, notice, children }: AppTemplateProps) {
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-300 flex-col gap-12 px-4 pt-14 pb-8 wrap-anywhere max-lg:tall:pb-40 md:gap-16 md:px-15 md:pt-10 md:max-lg:tall:pb-52 lg:flex-row lg:items-stretch lg:gap-6.75 lg:px-4 lg:py-14 min-[78rem]:px-0">
      <SideMenu {...menu} />
      <main className="flex min-w-0 flex-1 flex-col gap-12 md:gap-16 lg:gap-14">
        {notice}
        {children}
      </main>
    </div>
  )
}
