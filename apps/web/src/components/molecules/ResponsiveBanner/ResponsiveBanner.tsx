type BannerImage = {
  src: string
  width: number
  height: number
}

export type Banner = {
  desktop: BannerImage
  tablet: BannerImage
  mobile: BannerImage
  alt: string
}

// As media queries acompanham os breakpoints `lg` e `md` do Tailwind.
// Cada versão declara suas dimensões, porque as proporções são diferentes.
export function ResponsiveBanner({ desktop, tablet, mobile, alt }: Banner) {
  return (
    <picture>
      <source
        media="(min-width: 64rem)"
        srcSet={desktop.src}
        width={desktop.width}
        height={desktop.height}
      />
      <source
        media="(min-width: 48rem)"
        srcSet={tablet.src}
        width={tablet.width}
        height={tablet.height}
      />
      <img
        src={mobile.src}
        width={mobile.width}
        height={mobile.height}
        alt={alt}
        fetchPriority="high"
        className="mx-auto h-auto max-w-full"
      />
    </picture>
  )
}
