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
  for (let step = 0; step < 3; step++) wait(1000)
}

/** The word on the card, which the guesser can't see but the others read out of. */
const shownWord = () =>
  screen.getByRole('button', { name: /^Слово: / }).getAttribute('aria-label') ?? ''

/** The guesser takes the phone: tap the card, then 3-2-1 until it flips. */
async function openCard(user: User) {
  await user.click(screen.getByRole('button', { name: /^Закрита картка/ }))
  countDown()
}

function setUp() {
  localStorage.setItem('razom.players', JSON.stringify(['Оля', 'Петро']))
  const view = renderRoute('/games/who-am-i')
  return { ...view, user: userEvent.setup({ advanceTimers: vi.advanceTimersByTime }) }
}

type User = ReturnType<typeof setUp>['user']

/**
 * Goes through the setup steps (players, settings, categories) with the defaults, but
 * with the order kept, so the players guess in list order.
 */
async function setUpGame(user: User, target: string) {
  await user.click(screen.getByRole('button', { name: 'Нова гра' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Хто грає?' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Далі' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Налаштування гри' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: target }))
  const shuffle = screen.getByRole('switch', { name: /Перемішувати щораунду/ })
  expect(shuffle).toBeChecked()
  await user.click(shuffle)
  await user.click(screen.getByRole('button', { name: 'Далі' }))
  await user.click(screen.getByRole('button', { name: 'Почати гру' }))
}

/** Plays one turn: guessed after `seconds`, or the round is ended from the pause. */
async function takeTurn(user: User, seconds: number | null) {
  await openCard(user)
  if (seconds === null) {
    await user.click(screen.getByRole('button', { name: 'Пауза' }))
    await user.click(screen.getByRole('button', { name: 'Завершити раунд' }))
  } else {
    wait(seconds * 1000)
    await user.click(screen.getByRole('button', { name: 'Вгадано' }))
  }
}

describe('WhoAmIPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    // The first player on the list guesses first.
    vi.spyOn(Math, 'random').mockReturnValue(0)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('deals the first card face down, saying whose turn it is', async () => {
    const { user } = setUp()
    expect(screen.queryByRole('group', { name: 'Режим гри' })).not.toBeInTheDocument()
    await setUpGame(user, '3')

    expect(screen.getByRole('heading', { level: 1, name: 'Раунд 1' })).toBeInTheDocument()
    expect(screen.getByText('Вгадує Оля · Гра до 3')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Вгадано' })).not.toBeInTheDocument()

    // The word stays hidden through 3-2-1, while the guesser turns the screen away.
    await user.click(screen.getByRole('button', { name: /^Закрита картка. Вгадує Оля/ }))
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Слово: / })).not.toBeInTheDocument()
    countDown()
    expect(shownWord()).toMatch(/^Слово: .+/)
    expect(screen.getByRole('button', { name: 'Вгадано' })).toBeInTheDocument()
  })

  it('needs at least one category with words', async () => {
    const { user } = setUp()
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Категорії' })).toBeInTheDocument()
    for (const topic of [/Тварини/, /Їжа/, /Предмети/, /Персонажі/]) {
      await user.click(screen.getByRole('button', { name: topic }))
    }
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Оберіть хоча б одну категорію.')

    await user.click(screen.getByRole('button', { name: /Свої слова/ }))
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Додайте свої слова')
  })

  it('stops the stopwatch while the round is paused', async () => {
    const { user } = setUp()
    await setUpGame(user, '3')
    await openCard(user)
    wait(5000)
    await user.click(screen.getByRole('button', { name: 'Пауза' }))
    expect(screen.getByRole('dialog', { name: 'Пауза' })).toBeInTheDocument()
    wait(60_000)
    await user.click(screen.getByRole('button', { name: 'Продовжити' }))
    wait(2000)
    expect(screen.getByRole('timer')).toHaveTextContent('0:07')
  })

  it('gives the point to the fastest of each lap, up to the target', async () => {
    const { user } = setUp()
    await setUpGame(user, '3')

    // Lap 1: Petro is faster.
    await takeTurn(user, 20)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Оля вгадує за 0:20')
    expect(screen.getByText('Слово було')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await takeTurn(user, 5)
    await user.click(screen.getByRole('button', { name: 'Результати раунду' }))

    // The round's results: the fastest first, with the point and the game's score.
    expect(screen.getByRole('heading', { level: 1, name: 'Результати раунду' })).toBeInTheDocument()
    const rows = within(screen.getByRole('list', { name: 'Результати раунду' })).getAllByRole(
      'listitem',
    )
    expect(rows[0]).toHaveTextContent(/^ППетро.+0:05\+1$/)
    expect(rows[1]).toHaveTextContent(/^ООля.+0:200$/)
    const scores = within(screen.getByRole('list', { name: 'Рахунок' }))
    expect(scores.getByText('Петро').parentElement).toHaveTextContent('Петро1')
    await user.click(screen.getByRole('button', { name: 'Продовжити' }))

    // Lap 2: nobody guesses.
    await takeTurn(user, null)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Оля: цього разу не вийшло')
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await takeTurn(user, null)
    await user.click(screen.getByRole('button', { name: 'Результати раунду' }))
    expect(screen.getByText('У цьому раунді ніхто не вгадав, балів немає.')).toBeInTheDocument()
    expect(screen.getAllByText(/не вгадано/)).toHaveLength(2)
    await user.click(screen.getByRole('button', { name: 'Продовжити' }))

    // Laps 3 and 4: Petro again, which makes 3.
    for (let lap = 0; lap < 2; lap++) {
      await takeTurn(user, 30)
      await user.click(screen.getByRole('button', { name: 'Далі' }))
      await takeTurn(user, 10)
      await user.click(screen.getByRole('button', { name: 'Результати раунду' }))
      if (lap === 0) await user.click(screen.getByRole('button', { name: 'Продовжити' }))
    }
    expect(screen.getByText('🏁 3+ балів набрано: Петро!')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '🏆 До переможця' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Петро' })).toBeInTheDocument()
    expect(screen.getByText(/Раундів: 4/)).toBeInTheDocument()
  })

  it('shows the word that was guessed, and swaps a strange word for another', async () => {
    const { user } = setUp()
    await setUpGame(user, '3')
    await openCard(user)
    const first = shownWord()
    wait(30_000)
    await user.click(screen.getByRole('button', { name: 'Інше слово' }))
    const second = shownWord()
    expect(second).not.toBe(first)
    // The stopwatch starts again for the new word.
    expect(screen.getByRole('timer')).toHaveTextContent('0:00')

    wait(7000)
    await user.click(screen.getByRole('button', { name: 'Вгадано' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Оля вгадує за 0:07')
    expect(screen.getByText('Слово було').nextElementSibling).toHaveTextContent(
      second.replace('Слово: ', ''),
    )
  })
})
