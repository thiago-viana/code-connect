import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TabList } from './TabList.tsx'

describe('TabList', () => {
  it('marca a opção atual e avisa a escolha', async () => {
    const onChange = vi.fn()
    render(
      <TabList
        label="Ordenar posts"
        options={[
          { value: 'a', label: 'Recentes' },
          { value: 'b', label: 'Populares' },
        ]}
        value="a"
        onChange={onChange}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Recentes', pressed: true }),
    ).toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: 'Populares', pressed: false }),
    )

    expect(onChange).toHaveBeenCalledWith('b')
  })
})
