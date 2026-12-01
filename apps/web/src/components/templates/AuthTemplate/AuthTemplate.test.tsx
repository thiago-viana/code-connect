import { render, screen } from '@testing-library/react'
import { AuthTemplate } from './AuthTemplate.tsx'

describe('AuthTemplate', () => {
  it.each(['comfortable', 'compact'] as const)(
    'monta o layout %s com o conteúdo recebido',
    (density) => {
      render(
        <AuthTemplate
          banner={{
            desktop: { src: '/d.webp', width: 407, height: 636 },
            tablet: { src: '/t.webp', width: 528, height: 415 },
            mobile: { src: '/m.webp', width: 296, height: 360 },
            alt: 'Banner',
          }}
          title="Título"
          subtitle="Subtítulo"
          footer={<p>Rodapé</p>}
          density={density}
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
    },
  )
})
