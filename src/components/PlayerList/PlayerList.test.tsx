import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

describe('PlayerList', () => {
  it('keeps the names typed in one game for the next one', async () => {
    const closer = renderRoute('/games/whos-closer')
    await closer.user.click(screen.getByRole('button', { name: 'Нова гра' }))
    await closer.user.type(screen.getByRole('textbox', { name: 'Ім’я гравця 1' }), 'Оля')
    await closer.user.type(screen.getByRole('textbox', { name: 'Ім’я гравця 2' }), 'Петро')
    await closer.user.click(screen.getByRole('button', { name: /Додати гравця/ }))
    await closer.user.type(screen.getByRole('textbox', { name: 'Ім’я гравця 3' }), 'Іра')
    closer.unmount()

    const first = renderRoute('/games/whos-first')
    await first.user.click(screen.getByRole('button', { name: 'Нова гра' }))
    expect(screen.getByRole('textbox', { name: 'Ім’я гравця 1' })).toHaveValue('Оля')
    expect(screen.getByRole('textbox', { name: 'Ім’я гравця 2' })).toHaveValue('Петро')
    expect(screen.getByRole('textbox', { name: 'Ім’я гравця 3' })).toHaveValue('Іра')
  })

  it('removes players down to the game’s minimum', async () => {
    const { user } = renderRoute('/games/whos-first')
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    await user.click(screen.getByRole('button', { name: /Додати гравця/ }))
    await user.click(screen.getByRole('button', { name: 'Видалити гравця 3' }))
    expect(screen.getAllByRole('textbox')).toHaveLength(2)
    expect(screen.queryByRole('button', { name: /Видалити гравця/ })).not.toBeInTheDocument()
  })

  it('stops a game that takes fewer players than the list has', async () => {
    localStorage.setItem(
      'kolo-play.players',
      JSON.stringify(Array.from({ length: 13 }, (_, i) => `Гравець ${i + 1}`)),
    )
    const { user } = renderRoute('/games/whos-first')
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    expect(screen.queryByRole('button', { name: /Додати гравця/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    expect(screen.getByRole('alert')).toHaveTextContent('У цій грі не більше 12 гравців.')
  })
})
