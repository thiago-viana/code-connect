import type { ReactNode } from 'react'
import { BackgroundSymbols } from '../../atoms/BackgroundSymbols/BackgroundSymbols.tsx'
import {
  ResponsiveBanner,
  type Banner,
} from '../../molecules/ResponsiveBanner/ResponsiveBanner.tsx'

const densities = {
  // Em desktop, cabeçalho e formulário ficam mais estreitos que o rodapé.
  comfortable: {
    content: 'gap-10 lg:mx-auto lg:w-full lg:max-w-79.5',
  },
  compact: {
    content: 'gap-8',
  },
}

type AuthTemplateProps = {
  banner: Banner
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
  density?: keyof typeof densities
}

export function AuthTemplate({
  banner,
  title,
  subtitle,
  children,
  footer,
  density = 'comfortable',
}: AuthTemplateProps) {
  return (
    <main className="relative flex min-h-svh items-center justify-center px-4 py-14 md:py-20 lg:py-14">
      <BackgroundSymbols />

      <div className="relative flex w-full max-w-162 flex-col gap-8 rounded-2xl border border-graphite bg-dark-gray px-3.75 py-8 md:rounded-4xl md:px-14.75 md:py-14 lg:max-w-249 lg:flex-row lg:items-start lg:justify-between lg:gap-0 lg:px-19.25">
        <div className="lg:w-101.75 lg:shrink-0">
          <ResponsiveBanner {...banner} />
        </div>

        <div className="flex flex-col md:px-6 lg:w-102.5 lg:px-8">
          <div className={`flex flex-col ${densities[density].content}`}>
            <header className="flex flex-col gap-6">
              <h1 className="text-2xl font-semibold lg:text-3xl">
                {title}
              </h1>
              <p className="text-xl">{subtitle}</p>
            </header>
            {children}
          </div>
          <div className="mt-8">{footer}</div>
        </div>
      </div>
    </main>
  )
}
