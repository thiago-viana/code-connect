import { screen } from '@testing-library/react'
import { Route, Routes, useLocation } from 'react-router'
import { ana, mockApi } from '../test/api.ts'
import { renderWithApp } from '../test/render.tsx'
import { RequireAuth } from './RequireAuth.tsx'
import { tokenStorage } from './tokenStorage.ts'

function From() {
  return <p>Veio de {(useLocation().state as { from: string }).from}</p>
}

const routes = (
  <Routes>
    <Route element={<RequireAuth />}>
      <Route path="/" element={<p>Área logada</p>} />
    </Route>
    <Route path="/login" element={<p>Tela de login</p>} />
  </Routes>
)

describe('RequireAuth', () => {
  it('manda o visitante para o login', () => {
    renderWithApp(routes)

    expect(screen.getByTestId('path')).toHaveTextContent('/login')
    expect(screen.queryByText('Área logada')).not.toBeInTheDocument()
  })

  it('mostra a rota depois de conferir o token', async () => {
    tokenStorage.save('abc', true)
    mockApi({ 'GET /v1/users/me': { body: ana } })

    renderWithApp(routes)

    expect(screen.queryByText('Área logada')).not.toBeInTheDocument()
    expect(await screen.findByText('Área logada')).toBeInTheDocument()
  })

  it('mostra o erro, sem a rota, se não conseguir conferir', async () => {
    tokenStorage.save('abc', true)
    mockApi({ 'GET /v1/users/me': { status: 500 } })

    renderWithApp(routes)

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.queryByText('Área logada')).not.toBeInTheDocument()
  })

  it('lembra a página pedida, para voltar depois do login', () => {
    renderWithApp(
      <Routes>
        <Route element={<RequireAuth />}>
          <Route path="/publicar" element={<p>Área logada</p>} />
        </Route>
        <Route path="/login" element={<From />} />
      </Routes>,
      '/publicar?a=1',
    )

    expect(screen.getByText('Veio de /publicar?a=1')).toBeInTheDocument()
  })
})
