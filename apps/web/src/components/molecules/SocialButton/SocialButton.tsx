type SocialButtonProps = {
  name: string
  logo: { src: string; width: number; height: number }
  onClick: () => void
}

export function SocialButton({ name, logo, onClick }: SocialButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-w-11 cursor-pointer flex-col items-center gap-1 rounded text-xs outline-offset-2 hover:brightness-125 focus-visible:outline-2 focus-visible:outline-highlight"
    >
      <img src={logo.src} width={logo.width} height={logo.height} alt="" />
      {name}
    </button>
  )
}
