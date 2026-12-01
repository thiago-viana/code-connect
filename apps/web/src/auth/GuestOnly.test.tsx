import { screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { ana, mockApi } from '../test/api.ts'
import { renderWithApp } from '../test/render.tsx'
import { GuestOnly } from './GuestOnly.tsx'
import { tokenStorage } from './tokenStorage.ts'

const routes = (
  <Routes>
    <Route element={<GuestOnly />}>
      <Route path="/login" element={<p>Tela de login</p>} />
    </Route>
    <Route path="/" element={<p>Área logada</p>} />
  </Routes>
)

describe('GuestOnly', () => {
  it('mostra a rota ao visitante', () => {
    renderWithApp(routes, '/login')

    expect(screen.getByText('Tela de login')).toBeInTheDocument()
  })

  it('manda quem já entrou para o início', async () => {
    tokenStorage.save('abc', true)
    mockApi({ 'GET /v1/users/me': { body: ana } })

    renderWithApp(routes, '/login')

    await waitFor(() =>
      expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/),
    )
    expect(screen.getByText('Área logada')).toBeInTheDocument()
  })

  it('mostra o erro se não conseguir conferir o token', async () => {
    tokenStorage.save('abc', true)
    mockApi({ 'GET /v1/users/me': { status: 500 } })

    renderWithApp(routes, '/login')

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.queryByText('Tela de login')).not.toBeInTheDocument()
  })

  it('devolve quem entrou à página de onde veio', async () => {
    tokenStorage.save('abc', true)
    mockApi({ 'GET /v1/users/me': { body: ana } })

    renderWithApp(routes, {
      pathname: '/login',
      state: { from: '/posts/1' },
    })

    await waitFor(() =>
      expect(screen.getByTestId('path')).toHaveTextContent('/posts/1'),
    )
  })
})
