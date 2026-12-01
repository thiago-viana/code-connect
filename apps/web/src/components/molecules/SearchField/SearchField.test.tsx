import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchField } from './SearchField.tsx'

describe('SearchField', () => {
  it('busca o termo com Enter e limpa o campo', async () => {
    const onSearch = vi.fn()
    render(<SearchField onSearch={onSearch} />)
    const field = screen.getByRole('searchbox', { name: 'Buscar posts' })

    await userEvent.type(field, '  react {Enter}')

    expect(onSearch).toHaveBeenCalledExactlyOnceWith('react')
    expect(field).toHaveValue('')
  })

  it('busca pelo botão e ignora uma busca vazia', async () => {
    const onSearch = vi.fn()
    render(<SearchField onSearch={onSearch} />)
    const button = screen.getByRole('button', { name: 'Buscar' })

    await userEvent.click(button)
    expect(onSearch).not.toHaveBeenCalled()

    await userEvent.type(screen.getByRole('searchbox'), 'css')
    await userEvent.click(button)
    expect(onSearch).toHaveBeenCalledWith('css')
  })
})
