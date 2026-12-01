import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button.tsx'

describe('Button', () => {
  it('mostra o conteúdo e responde ao clique', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Login</Button>)

    await userEvent.click(screen.getByRole('button', { name: 'Login' }))

    expect(onClick).toHaveBeenCalledOnce()
  })

  it.each(['outline', 'neutral'] as const)(
    'funciona na variante %s',
    async (variant) => {
      const onClick = vi.fn()
      render(
        <Button variant={variant} onClick={onClick}>
          Descartar
        </Button>,
      )

      await userEvent.click(screen.getByRole('button', { name: 'Descartar' }))

      expect(onClick).toHaveBeenCalledOnce()
    },
  )
})
