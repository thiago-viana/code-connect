type AvatarProps = {
  name: string
}

// A API não guarda fotos: o avatar mostra a inicial do nome. É decorativo,
// porque o nome sempre aparece ao lado.
export function Avatar({ name }: AvatarProps) {
  const [initial = '?'] = Array.from(name.trim())

  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-light-gray text-base font-semibold text-dark-gray uppercase"
    >
      {initial}
    </span>
  )
}
