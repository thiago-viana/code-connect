import type { ReactNode } from 'react'
import {
  ResponsiveBanner,
  type Banner,
} from '../../molecules/ResponsiveBanner/ResponsiveBanner.tsx'

type AuthTemplateProps = {
  banner: Banner
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

export function AuthTemplate({
  banner,
  title,
  subtitle,
  children,
  footer,
}: AuthTemplateProps) {
  return (
    <main className="flex min-h-svh items-center justify-center px-6 py-8">
      <div className="flex w-full flex-col items-center gap-8 lg:w-auto lg:flex-row lg:items-start lg:gap-17">
        <div className="w-full max-w-80 md:max-w-132 lg:w-102 lg:shrink-0">
          <ResponsiveBanner {...banner} />
        </div>

        <div className="w-full max-w-80 lg:w-80">
          <h1 className="text-title leading-12 font-semibold">{title}</h1>
          <p className="mt-6 text-subtitle">{subtitle}</p>
          <div className="mt-10">{children}</div>
          <div className="mt-7">{footer}</div>
        </div>
      </div>
    </main>
  )
}
