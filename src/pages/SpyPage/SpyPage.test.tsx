import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

describe('SpyPage', () => {
  it('limits spies to a minority of players', async () => {
    const { user } = renderRoute('/games/spy')

    expect(screen.getByRole('heading', { level: 1, name: 'Шпигун' })).toBeInTheDocument()
    for (let i = 0; i < 3; i++)
      await user.click(screen.getByRole('button', { name: 'Менше гравців' }))

    expect(screen.getByRole('status', { name: 'Гравці' })).toHaveTextContent('3')
    expect(screen.getByRole('button', { name: 'Більше шпигунів' })).toBeDisabled()
    expect(screen.getByText('Для цієї кількості гравців — 1')).toBeInTheDocument()
  })

  it('needs at least one location category', async () => {
    const { user } = renderRoute('/games/spy')

    await user.click(screen.getByRole('button', { name: /Класика/ }))

    expect(screen.getByRole('alert')).toHaveTextContent('Обери хоча б одну категорію.')
    expect(screen.getByRole('button', { name: 'Роздати карти' })).toBeDisabled()
  })

  it('deals one card per player with exactly one spy', async () => {
    const { user } = renderRoute('/games/spy')
    for (let i = 0; i < 3; i++)
      await user.click(screen.getByRole('button', { name: 'Менше гравців' }))
    await user.click(screen.getByRole('button', { name: 'Роздати карти' }))

    const seen: string[] = []
    for (let number = 1; number <= 3; number++) {
      expect(
        screen.getByText(
          (_, element) =>
            element?.tagName === 'H1' && element.textContent === `Гравець ${number} з 3`,
        ),
      ).toBeInTheDocument()
      await user.click(
        screen.getByRole('button', { name: `Карта гравця ${number}. Натисни, щоб відкрити` }),
      )
      const card = screen.getByRole('button', { name: /^(Ти шпигун|Локація: .+)$/ })
      seen.push(card.getAttribute('aria-label') ?? '')
      await user.click(card)
    }

    expect(seen.filter((label) => label === 'Ти шпигун')).toHaveLength(1)
    expect(new Set(seen.filter((label) => label !== 'Ти шпигун')).size).toBe(1)
    expect(screen.getByRole('heading', { name: 'Карти роздано' })).toBeInTheDocument()
  })

  it('reveals the answer only after a second tap', async () => {
    const { user } = renderRoute('/games/spy')
    for (let i = 0; i < 3; i++)
      await user.click(screen.getByRole('button', { name: 'Менше гравців' }))
    await user.click(screen.getByRole('button', { name: 'Роздати карти' }))
    for (let number = 1; number <= 3; number++) {
      await user.click(screen.getByRole('button', { name: /Натисни, щоб відкрити/ }))
      await user.click(screen.getByRole('button', { name: /^(Ти шпигун|Локація: .+)$/ }))
    }

    expect(screen.getByRole('list')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Показати локацію і шпигунів' }))
    expect(screen.queryByText(/Шпигун: гравець/)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Гру завершено? Натисни ще раз' }))
    expect(screen.getByText(/Шпигун: гравець [123]/)).toBeInTheDocument()
  })

  it('can stop dealing and go back to settings', async () => {
    const { user } = renderRoute('/games/spy')
    await user.click(screen.getByRole('button', { name: 'Роздати карти' }))
    await user.click(screen.getByRole('button', { name: 'Вийти' }))

    const dialog = screen.getByRole('alertdialog', { name: 'Перервати роздачу?' })
    await user.click(within(dialog).getByRole('button', { name: 'Вийти до налаштувань' }))

    expect(screen.getByRole('button', { name: 'Роздати карти' })).toBeInTheDocument()
  })

  it('remembers the settings', async () => {
    const first = renderRoute('/games/spy')
    await first.user.click(screen.getByRole('button', { name: 'Більше гравців' }))
    first.unmount()

    renderRoute('/games/spy')
    expect(screen.getByRole('status', { name: 'Гравці' })).toHaveTextContent('7')
  })

  it('deals with the Space bar and asks before Esc leaves', async () => {
    const { user } = renderRoute('/games/spy')
    await user.click(screen.getByRole('button', { name: 'Роздати карти' }))

    await user.keyboard(' ')
    expect(screen.getByRole('button', { name: /^(Ти шпигун|Локація: .+)$/ })).toBeInTheDocument()
    await user.keyboard(' ')
    expect(
      screen.getByRole('button', { name: 'Карта гравця 2. Натисни, щоб відкрити' }),
    ).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.getByRole('alertdialog', { name: 'Перервати роздачу?' })).toBeInTheDocument()
  })
})
