import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SocialButton } from './SocialButton.tsx'

describe('SocialButton', () => {
  it('mostra o nome do provedor e responde ao clique', async () => {
    const onClick = vi.fn()
    render(
      <SocialButton
        name="Github"
        logo={{ src: '/Github.png', width: 33, height: 32 }}
        onClick={onClick}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Github' }))

    expect(onClick).toHaveBeenCalledOnce()
  })
})
