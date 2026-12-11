import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

describe('GamePage', () => {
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
