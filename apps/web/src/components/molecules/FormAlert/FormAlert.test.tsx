import { render, screen } from '@testing-library/react'
import { FormAlert } from './FormAlert.tsx'

describe('FormAlert', () => {
  it('anuncia o erro como alerta', () => {
    render(<FormAlert message="Algo falhou." />)

    expect(screen.getByRole('alert')).toHaveTextContent('Algo falhou.')
  })

  it('anuncia o sucesso como status', () => {
    render(<FormAlert message="Tudo certo." tone="success" />)

    expect(screen.getByRole('status')).toHaveTextContent('Tudo certo.')
  })
})
