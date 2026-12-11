import { screen } from '@testing-library/react'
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

  it('switches to English and remembers the choice', async () => {
    const { user } = renderRoute('/')

    await user.click(screen.getByRole('button', { name: 'English' }))

    expect(screen.getByRole('heading', { name: 'Pick a game' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem('kolo-play.language')).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })

  it('opens a game from its card', async () => {
    const { user } = renderRoute('/')

    await user.click(screen.getByRole('link', { name: /Шпигун/ }))

    expect(screen.getByRole('heading', { level: 1, name: 'Шпигун' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Роздати карти' })).toBeInTheDocument()
  })
})
