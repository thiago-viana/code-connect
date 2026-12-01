// Decoração do fundo: fica atrás do conteúdo e não gera rolagem.
export function BackgroundSymbols() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <img
        src="/symbol.svg"
        alt=""
        className="absolute top-0 left-0 h-auto w-19 md:w-72 lg:-top-1.75 lg:left-35.5 lg:w-101.75"
      />
      <img
        src="/symbol.svg"
        alt=""
        className="absolute right-0 bottom-0 h-auto w-19 md:bottom-14 md:w-72 lg:right-35.5 lg:bottom-0 lg:w-101.75"
      />
    </div>
  )
}
