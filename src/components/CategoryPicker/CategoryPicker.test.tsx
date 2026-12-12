import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { CategoryPicker } from './CategoryPicker'

const ITEMS = [
  { id: 'animals', name: 'Тварини', emoji: '🐘' },
  { id: 'food', name: 'Їжа', emoji: '🍕' },
] as const
type Id = (typeof ITEMS)[number]['id'] | 'own'

function Picker({ initial }: { initial: Id[] }) {
  const [selected, setSelected] = useState<Id[]>(initial)
  return (
    <CategoryPicker
      title="Категорії"
      items={ITEMS}
      extras={[{ id: 'own', name: 'Свої слова', emoji: '✍️' }]}
      selected={selected}
      onChange={setSelected}
    />
  )
}

describe('CategoryPicker', () => {
  it('toggles categories and counts the selected ones', async () => {
    const user = userEvent.setup()
    render(<Picker initial={['animals']} />)
    expect(screen.getByRole('region', { name: 'Категорії' })).toBeInTheDocument()
    expect(screen.getByText('Обрано 1 з 2')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Їжа/ }))
    expect(screen.getByRole('button', { name: /Їжа/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Обрано 2 з 2')).toBeInTheDocument()
  })

  it('selects and clears every category but leaves extras alone', async () => {
    const user = userEvent.setup()
    render(<Picker initial={['own']} />)
    await user.click(screen.getByRole('button', { name: 'Обрати всі' }))
    expect(screen.getByRole('button', { name: /Тварини/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /Їжа/ })).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Зняти всі' }))
    expect(screen.getByRole('button', { name: /Тварини/ })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: /Свої слова/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })
})
