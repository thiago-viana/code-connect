import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, type InitialEntry } from 'react-router'
import { AuthProvider } from '../auth/AuthProvider.tsx'
import { CurrentPath } from './CurrentPath.tsx'

// Renderiza com roteador e sessão, expondo o caminho atual em `path`.
export function renderWithApp(ui: ReactNode, entry: InitialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <AuthProvider>
        {ui}
        <CurrentPath />
      </AuthProvider>
    </MemoryRouter>,
  )
}
