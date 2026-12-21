import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

function wait(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

/** Runs the 3-2-1 countdown, one step at a time so each next step gets scheduled. */
function countDown() {
  for (let step = 0; step < 3; step++) wait(700)
}

async function setUpGame() {
  const view = renderRoute('/games/alias')
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  await user.click(screen.getByRole('button', { name: 'Нова гра' }))
  await user.click(screen.getByRole('button', { name: 'Далі' }))
  return { ...view, user }
}

describe('AliasPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('sets up between two and six teams', async () => {
    const { user } = await setUpGame()
    await user.click(screen.getByRole('button', { name: 'Назад' }))

    expect(screen.getByRole('textbox', { name: 'Назва команди 1' })).toHaveValue('Кмітливі їжаки')
    expect(screen.getByRole('button', { name: 'Видалити команду 1' })).toBeDisabled()

    for (let i = 0; i < 4; i++)
      await user.click(screen.getByRole('button', { name: /Додати команду/ }))
    expect(screen.getAllByRole('textbox')).toHaveLength(6)
    expect(screen.getByRole('button', { name: /Додати команду/ })).toBeDisabled()
    expect(screen.getByText('Максимум — 6 команд.')).toBeInTheDocument()
  })

  it('plays with the teams from the players screen', async () => {
    localStorage.setItem(
      'razom.players',
      JSON.stringify({
        players: [
          { id: 1, name: 'Оля', color: 0 },
          { id: 2, name: 'Тарас', color: 1 },
          { id: 3, name: 'Іра', color: 2 },
        ],
        teams: [
          { name: 'Сови', color: 5, members: [1, 3] },
          { name: 'Лиси', color: 6, members: [2] },
        ],
      }),
    )
    const { user } = await setUpGame()
    await user.click(screen.getByRole('button', { name: 'Назад' }))
    await user.click(screen.getByRole('button', { name: 'Взяти наші команди (2)' }))

    expect(screen.getByRole('textbox', { name: 'Назва команди 1' })).toHaveValue('Сови')
    expect(screen.getByText('Оля, Іра')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Сови' })).toBeInTheDocument()
    // The team decides who explains, so the screen names no player.
    expect(screen.queryByText(/Оля/)).not.toBeInTheDocument()
  })

  it('offers to split the players into teams when there are none', async () => {
    const { user } = await setUpGame()
    await user.click(screen.getByRole('button', { name: 'Назад' }))
    expect(screen.getByRole('link', { name: 'Розбити гравців на команди' })).toHaveAttribute(
      'href',
      '/players?tab=teams',
    )
  })

  it('plays a round: swipe words, fix one in review, and score it', async () => {
    const { user } = await setUpGame()
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))

    expect(screen.getByRole('heading', { name: 'Кмітливі їжаки' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Почати раунд' }))
    expect(screen.getByRole('button', { name: /Вгадали/ })).toBeDisabled()
    countDown()

    await user.click(screen.getByRole('button', { name: /Вгадали/ }))
    await user.click(screen.getByRole('button', { name: /Вгадали/ }))
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('timer')).toHaveTextContent(/^\d:\d\d$/)

    await user.click(screen.getByRole('button', { name: 'Пауза' }))
    await user.click(screen.getByRole('button', { name: 'Завершити раунд' }))

    expect(screen.getByRole('heading', { name: 'Раунд завершено' })).toBeInTheDocument()
    // Two guessed, one skipped with the penalty on.
    expect(screen.getByText('+1')).toBeInTheDocument()
    const skipped = screen.getByRole('button', { name: /, пропущено$/ })
    await user.click(skipped)
    expect(screen.getByText('+3')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Зарахувати' }))
    expect(screen.getByRole('heading', { name: 'Шалені вареники' })).toBeInTheDocument()
    const board = screen.getByRole('list')
    expect(within(board).getAllByRole('listitem')[0]).toHaveTextContent('Кмітливі їжаки3')
  })

  it('keeps the last word when time runs out and lets any team claim it', async () => {
    const { user } = await setUpGame()
    await user.click(screen.getByRole('button', { name: '30 с' }))
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))
    await user.click(screen.getByRole('button', { name: 'Почати раунд' }))
    countDown()
    wait(30_100)

    expect(screen.getByRole('timer')).toHaveTextContent('Останнє слово')
    await user.click(screen.getByRole('button', { name: /Вгадали/ }))

    expect(screen.getByRole('heading', { name: 'Останнє слово — хто вгадав?' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Шалені вареники' }))
    await user.click(screen.getByRole('button', { name: 'Зарахувати' }))

    expect(within(screen.getByRole('list')).getAllByRole('listitem')[1]).toHaveTextContent(
      'Шалені вареникипояснює1',
    )
  })

  it('ends the game and offers a rematch', async () => {
    const { user } = await setUpGame()
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))
    await user.click(screen.getByRole('button', { name: 'Завершити гру' }))

    expect(screen.getByRole('heading', { name: 'Без переможця' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Грати ще раз' }))
    expect(screen.getByRole('button', { name: 'Почати раунд' })).toBeInTheDocument()
  })

  it('remembers a game between rounds', async () => {
    const first = await setUpGame()
    await first.user.click(screen.getByRole('button', { name: 'Далі' }))
    await first.user.click(screen.getByRole('button', { name: 'Почати гру' }))
    first.unmount()

    renderRoute('/games/alias')
    expect(screen.getByRole('button', { name: 'Почати раунд' })).toBeInTheDocument()
  })
})
