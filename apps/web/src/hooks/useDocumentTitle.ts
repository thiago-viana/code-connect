import { useEffect } from 'react'

// O título identifica a tela (WCAG 2.4.2), inclusive após navegar sem recarregar.
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Code Connect`
  }, [title])
}
