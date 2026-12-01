import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithApp } from '../test/render.tsx'
import { useRequireLogin } from './useRequireLogin.ts'

function Probe() {
  return <button onClick={useRequireLogin()}>curtir</button>
}

describe('useRequireLogin', () => {
  it('leva ao login', async () => {
    renderWithApp(<Probe />, '/posts/1')

    await userEvent.click(screen.getByRole('button', { name: 'curtir' }))

    expect(screen.getByTestId('path')).toHaveTextContent('/login')
  })
})
