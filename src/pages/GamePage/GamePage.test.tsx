import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

describe('GamePage', () => {
  it('shows a coming-soon placeholder for a game that is not playable yet', async () => {
    const { user, router } = renderRoute('/games/spy')

    expect(screen.getByRole('heading', { level: 1, name: 'Шпигун' })).toBeInTheDocument()
    expect(screen.getByText('Скоро буде')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'До списку ігор' }))
    expect(router.state.location.pathname).toBe('/')
  })

  it('opens the screen of a playable game', () => {
    renderRoute('/games/crocodile')

    expect(screen.getByRole('button', { name: /Закрита картка/ })).toBeInTheDocument()
    expect(screen.queryByText('Скоро буде')).not.toBeInTheDocument()
  })

  it('shows not found for an unknown game', () => {
    renderRoute('/games/chess')

    expect(screen.getByRole('heading', { name: 'Сторінку не знайдено' })).toBeInTheDocument()
  })
})
