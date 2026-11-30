import { render, screen } from '@testing-library/react'
import { AuthTemplate } from './AuthTemplate.tsx'

describe('AuthTemplate', () => {
  it('monta o layout com o conteúdo recebido', () => {
    render(
      <AuthTemplate
        banner={{
          desktop: '/d.png',
          tablet: '/t.png',
          mobile: '/m.png',
          alt: 'Banner',
        }}
        title="Título"
        subtitle="Subtítulo"
        footer={<p>Rodapé</p>}
      >
        <p>Formulário</p>
      </AuthTemplate>,
    )

    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Banner' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Título' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Subtítulo')).toBeInTheDocument()
    expect(screen.getByText('Formulário')).toBeInTheDocument()
    expect(screen.getByText('Rodapé')).toBeInTheDocument()
  })
})
