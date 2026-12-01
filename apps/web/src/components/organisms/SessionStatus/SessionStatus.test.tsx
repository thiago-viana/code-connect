import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SessionStatus } from './SessionStatus.tsx'

describe('SessionStatus', () => {
  it('avisa que a sessão está sendo conferida', () => {
    render(<SessionStatus />)

    expect(screen.getByRole('status')).toHaveTextContent(
      'Conferindo sua sessão.',
    )
  })

  it('mostra o erro e permite tentar de novo ou sair', async () => {
    const onRetry = vi.fn()
    const onLogout = vi.fn()
    render(
      <SessionStatus
        error="Sem conexão."
        onRetry={onRetry}
        onLogout={onLogout}
      />,
    )
    const user = userEvent.setup()

    expect(screen.getByRole('alert')).toHaveTextContent('Sem conexão.')
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    await user.click(screen.getByRole('button', { name: 'Sair' }))

    expect(onRetry).toHaveBeenCalledOnce()
    expect(onLogout).toHaveBeenCalledOnce()
  })
})
