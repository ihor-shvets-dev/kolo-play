import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

// Every released game has a screen, so pretend none do to see the placeholder future games get.
vi.mock('./gameScreens', () => ({ GAME_SCREENS: {} }))

describe('GamePage without a game screen', () => {
  it('shows a coming-soon placeholder', async () => {
    const { user, router } = renderRoute('/games/spy')

    expect(screen.getByRole('heading', { level: 1, name: 'Шпигун' })).toBeInTheDocument()
    expect(screen.getByText('Скоро буде')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'До списку ігор' }))
    expect(router.state.location.pathname).toBe('/')
  })
})
