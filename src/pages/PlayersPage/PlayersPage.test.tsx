import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

function saved() {
  return JSON.parse(localStorage.getItem('razom.players') ?? 'null') as {
    players: { id: number; name: string; color: number }[]
    teams: { name: string; color: number; members: number[] }[]
  }
}

function seat(names: string[]) {
  localStorage.setItem('razom.players', JSON.stringify(names))
}

/** A team's box, found by its name field. */
function teamBox(number: number): HTMLElement {
  const box = screen.getByRole('textbox', { name: `Назва команди ${number}` }).closest('section')
  if (!box) throw new Error(`team ${number} not found`)
  return box
}

describe('PlayersPage', () => {
  it('names players and picks each one a colour', async () => {
    const { user } = renderRoute('/players')
    await user.type(screen.getByRole('textbox', { name: 'Ім’я гравця 1' }), 'Оля')
    await user.click(screen.getByRole('button', { name: 'Колір гравця 1' }))
    await user.click(screen.getByRole('button', { name: 'Колір 5' }))

    expect(saved().players[0]).toMatchObject({ name: 'Оля', color: 4 })
    expect(screen.queryByRole('button', { name: 'Колір 5' })).not.toBeInTheDocument()
  })

  it('splits the players into teams and moves one with a tap', async () => {
    seat(['Оля', 'Тарас', 'Іра', 'Петро'])
    const { user } = renderRoute('/players')
    await user.click(screen.getByRole('tab', { name: /Команди/ }))
    await user.click(screen.getByRole('button', { name: 'Розбити на команди навмання' }))

    const teams = saved().teams
    expect(teams).toHaveLength(2)
    expect(teams.map((team) => team.members.length)).toEqual([2, 2])

    const [first, second] = [teamBox(1), teamBox(2)]
    const chip = within(first).getAllByRole('button', { pressed: false })[0]
    if (!chip) throw new Error('a player expected')
    const name = chip.textContent ?? ''
    await user.click(chip)
    await user.click(
      within(second).getByRole('button', { name: new RegExp(`Перемістити ${name}`) }),
    )

    expect(within(second).getByRole('button', { name })).toBeInTheDocument()
    expect(saved().teams.map((team) => team.members.length)).toEqual([1, 3])
  })

  it('moves a player by dragging them onto another team', async () => {
    seat(['Оля', 'Тарас', 'Іра', 'Петро'])
    const { user } = renderRoute('/players?tab=teams')
    await user.click(screen.getByRole('button', { name: 'Розбити на команди навмання' }))
    const [first, second] = [teamBox(1), teamBox(2)]
    const chip = within(first).getAllByRole('button', { pressed: false })[0]
    if (!chip) throw new Error('a player expected')

    // jsdom has no layout: point "under the finger" at the second team.
    const original = document.elementFromPoint
    document.elementFromPoint = () => second
    fireEvent.pointerDown(chip, { button: 0, pointerId: 1, clientX: 10, clientY: 10 })
    fireEvent.pointerMove(chip, { pointerId: 1, clientX: 60, clientY: 90 })
    fireEvent.pointerUp(chip, { pointerId: 1 })
    document.elementFromPoint = original

    expect(saved().teams.map((team) => team.members.length)).toEqual([1, 3])
  })

  it('sets how many players there are with one tap', async () => {
    seat(['Оля', 'Тарас', 'Іра'])
    const { user } = renderRoute('/players')
    await user.click(screen.getByRole('button', { name: '6' }))
    expect(screen.getAllByRole('textbox', { name: /Ім’я гравця/ })).toHaveLength(6)

    await user.click(screen.getByRole('button', { name: '2' }))
    expect(saved().players.map((player) => player.name)).toEqual(['Оля', 'Тарас'])
  })

  it('moves on to the next name on Enter and leaves the last one', async () => {
    seat(['Оля', 'Тарас'])
    const { user } = renderRoute('/players')
    await user.type(screen.getByRole('textbox', { name: 'Ім’я гравця 1' }), '{Enter}')
    expect(screen.getByRole('textbox', { name: 'Ім’я гравця 2' })).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(screen.getByRole('textbox', { name: 'Ім’я гравця 2' })).not.toHaveFocus()
  })

  it('picks a team colour and rolls random team names', async () => {
    seat(['Оля', 'Тарас', 'Іра', 'Петро'])
    const { user } = renderRoute('/players?tab=teams')
    await user.click(screen.getByRole('button', { name: 'Розбити на команди навмання' }))
    await user.click(screen.getByRole('button', { name: 'Колір команди 2' }))
    await user.click(screen.getByRole('button', { name: 'Колір 9' }))
    expect(saved().teams[1]?.color).toBe(8)

    await user.click(screen.getByRole('button', { name: 'Випадкові назви' }))
    const names = saved().teams.map((team) => team.name)
    expect(names.every((name) => name !== '')).toBe(true)
    expect(new Set(names).size).toBe(names.length)
  })

  it('starts a new list after a confirm step', async () => {
    seat(['Оля', 'Тарас', 'Іра'])
    const { user } = renderRoute('/players')
    await user.click(screen.getByRole('button', { name: 'Створити новий список' }))
    await user.click(screen.getByRole('button', { name: 'Стерти список' }))

    expect(screen.getAllByRole('textbox')).toHaveLength(2)
    expect(screen.getByRole('textbox', { name: 'Ім’я гравця 1' })).toHaveValue('')
  })
})
