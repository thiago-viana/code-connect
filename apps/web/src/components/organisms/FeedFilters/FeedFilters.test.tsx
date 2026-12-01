import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FeedFilters } from './FeedFilters.tsx'

function renderFilters(terms: string[] = []) {
  const onChange = vi.fn()
  render(
    <FeedFilters
      terms={terms}
      suggestions={['React', 'CSS']}
      onChange={onChange}
    />,
  )
  return onChange
}

const click = (name: string) =>
  userEvent.click(screen.getByRole('button', { name }))

describe('FeedFilters', () => {
  it('acrescenta uma busca ou uma sugestão', async () => {
    const onChange = renderFilters(['grid'])

    await userEvent.type(screen.getByRole('searchbox'), 'botão{Enter}')
    expect(onChange).toHaveBeenLastCalledWith(['grid', 'botão'])

    await click('CSS')
    expect(onChange).toHaveBeenLastCalledWith(['grid', 'CSS'])
  })

  it('remove uma busca ou todas, e não repete a sugestão ativa', async () => {
    const onChange = renderFilters(['react', 'grid'])

    expect(screen.queryByRole('button', { name: 'React' })).toBeNull()

    await click('Remover grid')
    expect(onChange).toHaveBeenLastCalledWith(['react'])

    await click('Limpar tudo')
    expect(onChange).toHaveBeenLastCalledWith([])
  })

  it('não oferece "Limpar tudo" sem buscas', () => {
    renderFilters()

    expect(screen.queryByRole('button', { name: 'Limpar tudo' })).toBeNull()
  })
})
