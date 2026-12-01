import { useId } from 'react'

type CodeBlockProps = {
  code: string
}

export function CodeBlock({ code }: CodeBlockProps) {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2">
      <h2 id={titleId} className="text-xl font-semibold text-medium-gray">
        Código:
      </h2>
      {/* Com rolagem própria, precisa receber foco para rolar pelo teclado. */}
      <pre
        tabIndex={0}
        aria-labelledby={titleId}
        role="group"
        className="max-h-96 overflow-auto rounded-lg bg-dark-gray p-4 font-mono text-base text-light-gray shadow-editor outline-offset-2 focus-visible:outline-2 focus-visible:outline-highlight"
      >
        <code>{code}</code>
      </pre>
    </section>
  )
}
