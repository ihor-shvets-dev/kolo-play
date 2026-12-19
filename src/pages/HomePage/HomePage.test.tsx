import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

describe('HomePage', () => {
  it('lists the first release games in Ukrainian by default', () => {
    renderRoute('/')

    expect(screen.getByRole('heading', { level: 1, name: 'Граймо разом' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Крокодил/ })).toHaveAttribute(
      'href',
      '/games/crocodile',
    )
    expect(screen.getByRole('link', { name: /Хто ближче/ })).toHaveAttribute(
      'href',
      '/games/whos-closer',
    )
    expect(screen.getByRole('link', { name: /Шпигун/ })).toHaveAttribute('href', '/games/spy')
  })

  it('groups the games by the device they play best on', () => {
    renderRoute('/')

    const gamesIn = (heading: string) =>
      within(screen.getByRole('region', { name: heading }))
        .getAllByRole('heading', { level: 3 })
        .map((game) => game.textContent)

    expect(gamesIn('Краще на телефоні')).toEqual(['Крокодил', 'Alias', 'Хто я?', 'Шпигун'])
    expect(gamesIn('Краще на комп’ютері')).toEqual(['Хто перший', 'Вгадай слово'])
    expect(gamesIn('Телефон або комп’ютер')).toEqual(['Хто ближче', 'Те чи те'])
  })

  it('switches to English and remembers the choice', async () => {
    const { user } = renderRoute('/')

    await user.click(screen.getByRole('button', { name: 'EN' }))

    expect(screen.getByRole('heading', { name: 'Best on a phone' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem('razom.language')).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })

  it('opens a game from its card', async () => {
    const { user } = renderRoute('/')

    await user.click(screen.getByRole('link', { name: /Шпигун/ }))

    expect(screen.getByRole('heading', { level: 1, name: 'Шпигун' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Нова гра' })).toBeInTheDocument()
  })
})
