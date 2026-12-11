import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

describe('GamePage', () => {
  it('shows a coming-soon placeholder for a known game', async () => {
    const { user, router } = renderRoute('/games/crocodile')

    expect(screen.getByRole('heading', { level: 1, name: 'Крокодил' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'До списку ігор' }))
    expect(router.state.location.pathname).toBe('/')
  })

  it('shows not found for an unknown game', () => {
    renderRoute('/games/chess')

    expect(screen.getByRole('heading', { name: 'Сторінку не знайдено' })).toBeInTheDocument()
  })
})
