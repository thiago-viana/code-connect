import type { ReactNode } from 'react'
import { BackgroundSymbols } from '../../atoms/BackgroundSymbols/BackgroundSymbols.tsx'

type CardTemplateProps = {
  title: string
  children: ReactNode
}

export function CardTemplate({ title, children }: CardTemplateProps) {
  return (
    <main className="relative flex min-h-svh items-center justify-center px-4 py-14">
      <BackgroundSymbols />

      <div className="relative flex w-full max-w-md flex-col gap-6 rounded-2xl border border-graphite bg-dark-gray px-4 py-8 wrap-anywhere md:px-12">
        <h1 className="text-2xl font-semibold lg:text-3xl">{title}</h1>
        {children}
      </div>
    </main>
  )
}
