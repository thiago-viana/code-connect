export type Banner = {
  desktop: string
  tablet: string
  mobile: string
  alt: string
}

// As media queries acompanham os breakpoints `lg` e `md` do Tailwind.
export function ResponsiveBanner({ desktop, tablet, mobile, alt }: Banner) {
  return (
    <picture>
      <source media="(min-width: 56rem)" srcSet={desktop} />
      <source media="(min-width: 48rem)" srcSet={tablet} />
      <img src={mobile} alt={alt} className="h-auto w-full" />
    </picture>
  )
}
