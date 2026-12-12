import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { GameResults } from './GameResults'

const names = () =>
  within(screen.getByRole('list'))
    .getAllByRole('listitem')
    .map((item) => item.textContent)

describe('GameResults', () => {
  it('crowns the winner and lists everyone by place', () => {
    const players = [
      { name: 'Оля', score: 2 },
      { name: 'Петро', score: 5 },
      { name: 'Іра', score: 2 },
    ]
    render(<GameResults players={players} note="Раундів: 7" />)
    expect(screen.getByText('Переможець')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Петро' })).toBeInTheDocument()
    expect(screen.getByText('Балів: 5 · Раундів: 7')).toBeInTheDocument()
    expect(names()).toEqual(['🥇Петро5', '🥈Оля2', '🥈Іра2'])
  })

  it('shows a draw between everyone in first place', () => {
    render(
      <GameResults
        players={[
          { name: 'Оля', score: 3 },
          { name: 'Петро', score: 3 },
        ]}
      />,
    )
    expect(screen.getByText('Нічия')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Оля і Петро' })).toBeInTheDocument()
  })

  it('names no winner when nobody scored', () => {
    render(
      <GameResults
        players={[
          { name: 'Оля', score: 0 },
          { name: 'Петро', score: 0 },
        ]}
      />,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Без переможця' })).toBeInTheDocument()
    expect(names()).toEqual(['–Оля0', '–Петро0'])
  })

  it('uses time to break a tie and can show it instead of the score', () => {
    const players = [
      { name: 'Оля', score: 1, time: 50_000 },
      { name: 'Петро', score: 1, time: 20_000 },
    ]
    render(<GameResults players={players} detail={(player) => `${(player.time ?? 0) / 1000}s`} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Петро' })).toBeInTheDocument()
    expect(names()).toEqual(['🥇Петро20s', '🥈Оля50s'])
  })
})
