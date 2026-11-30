import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SocialLogin } from './SocialLogin.tsx'

describe('SocialLogin', () => {
  it.each([
    ['Github', 'github'],
    ['Gmail', 'google'],
  ])('informa o provedor ao clicar em %s', async (name, provider) => {
    const onSelect = vi.fn()
    render(<SocialLogin onSelect={onSelect} />)

    await userEvent.click(screen.getByRole('button', { name }))

    expect(onSelect).toHaveBeenCalledExactlyOnceWith(provider)
  })
})
