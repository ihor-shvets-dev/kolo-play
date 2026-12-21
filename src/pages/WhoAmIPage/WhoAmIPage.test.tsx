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

/** The word on stage, which the guesser can't see but the others read out of. */
function shownWord() {
  return document.querySelector('section p[aria-live="polite"]')?.textContent ?? ''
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
async function setUpGame(user: User, mode: RegExp, target: string) {
  await user.click(screen.getByRole('button', { name: mode }))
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

/** Plays one yes/no turn: guessed after `seconds`, or gives up. */
async function yesNoTurn(user: User, seconds: number | null) {
  await user.click(screen.getByRole('button', { name: 'Почати хід' }))
  countDown()
  wait((seconds ?? 1) * 1000)
  await user.click(
    screen.getByRole('button', { name: seconds === null ? 'Завершити хід' : 'Вгадано!' }),
  )
  wait(1400)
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

  it('offers both modes, yes or no first, and no running scoreboard', () => {
    setUp()
    expect(screen.getByRole('heading', { level: 1, name: 'Хто я?' })).toBeInTheDocument()
    const [first, second] = within(screen.getByRole('group', { name: 'Режим гри' })).getAllByRole(
      'button',
    )
    expect(first).toHaveAccessibleName(/Так чи ні/)
    expect(first).toHaveAttribute('aria-pressed', 'true')
    expect(second).toHaveAccessibleName(/На швидкість/)
    expect(second).toHaveAttribute('aria-pressed', 'false')
    expect(screen.queryByRole('button', { name: 'Продовжити гру' })).not.toBeInTheDocument()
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

  it('takes turns against the clock, lets the guesser fix a turn and ends on the winner', async () => {
    const { user } = setUp()
    await setUpGame(user, /На швидкість/, '10')

    expect(screen.getByRole('heading', { level: 1, name: 'Вгадує Оля' })).toBeInTheDocument()
    expect(screen.getByText('Раунд 1')).toBeInTheDocument()
    expect(screen.getByText('Гра до 10')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Почати хід' }))
    countDown()

    await user.click(screen.getByRole('button', { name: 'Вгадано' }))
    expect(screen.getByText('Вгадано!')).toBeInTheDocument()
    wait(600)
    await user.click(screen.getByRole('button', { name: 'Пропуск' }))
    wait(600)
    await user.click(screen.getByRole('button', { name: 'Завершити хід' }))
    wait(1400)

    // Two answers plus the word left on screen when the turn ended.
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('1Оля: вгадано за хід')
    const list = within(screen.getByRole('list'))
    const answers = list.getAllByRole('button', { pressed: false })
    expect(answers).toHaveLength(2)
    await user.click(answers[0] as HTMLElement)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^2/)

    // The phone goes to the next player, with the fixed score on the board.
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Вгадує Петро' })).toBeInTheDocument()
    const scores = within(screen.getByRole('list', { name: 'Рахунок' }))
    expect(scores.getByText('Оля').parentElement).toHaveTextContent('Оля2')

    await user.click(screen.getByRole('button', { name: 'Завершити гру' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Оля' })).toBeInTheDocument()
    expect(screen.getByText(/гру завершено достроково/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Грати ще раз' }))
    expect(within(screen.getByRole('list', { name: 'Рахунок' })).getAllByText('0')).toHaveLength(2)
  })

  it('lets the last word be guessed after the clock runs out', async () => {
    const { user } = setUp()
    await user.click(screen.getByRole('button', { name: /На швидкість/ }))
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('button', { name: '30 с' }))
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))
    await user.click(screen.getByRole('button', { name: 'Почати хід' }))
    countDown()
    expect(screen.getByRole('timer')).toHaveTextContent('0:30')

    for (let second = 0; second < 31; second++) wait(1000)
    expect(screen.getByText('Час вийшов. Останнє слово!')).toBeInTheDocument()
    // The word stays on screen for as long as it takes.
    wait(5000)
    await user.click(screen.getByRole('button', { name: 'Вгадано' }))
    expect(screen.getByText('Час вийшов')).toBeInTheDocument()
    wait(1400)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^1/)
  })

  it('counts the last word as skipped when the guesser misses it', async () => {
    const { user } = setUp()
    await setUpGame(user, /На швидкість/, '10')
    await user.click(screen.getByRole('button', { name: 'Почати хід' }))
    countDown()
    for (let second = 0; second < 61; second++) wait(1000)
    await user.click(screen.getByRole('button', { name: 'Пропуск' }))
    wait(1400)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^0/)
  })

  it('gives yes or no points to the fastest of each lap, up to the target', async () => {
    const { user } = setUp()
    await setUpGame(user, /Так чи ні/, '3')

    // Lap 1: Petro is faster.
    await yesNoTurn(user, 20)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Оля вгадує за 0:20')
    expect(screen.getByText('Слово було')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await yesNoTurn(user, 5)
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
    await yesNoTurn(user, null)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Оля: цього разу не вийшло')
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await yesNoTurn(user, null)
    await user.click(screen.getByRole('button', { name: 'Результати раунду' }))
    expect(screen.getByText('У цьому раунді ніхто не вгадав, балів немає.')).toBeInTheDocument()
    expect(screen.getAllByText(/не вгадано/)).toHaveLength(2)
    await user.click(screen.getByRole('button', { name: 'Продовжити' }))

    // Laps 3 and 4: Petro again, which makes 3.
    for (let lap = 0; lap < 2; lap++) {
      await yesNoTurn(user, 30)
      await user.click(screen.getByRole('button', { name: 'Далі' }))
      await yesNoTurn(user, 10)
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
    await setUpGame(user, /Так чи ні/, '3')
    await user.click(screen.getByRole('button', { name: 'Почати хід' }))
    countDown()
    const first = shownWord()
    wait(30_000)
    await user.click(screen.getByRole('button', { name: 'Інше слово' }))
    const second = shownWord()
    expect(second).not.toBe(first)
    // The stopwatch starts again for the new word.
    expect(screen.getByRole('timer')).toHaveTextContent('0:00')

    wait(7000)
    await user.click(screen.getByRole('button', { name: 'Вгадано!' }))
    wait(1400)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Оля вгадує за 0:07')
    expect(screen.getByText('Слово було').nextElementSibling).toHaveTextContent(second)
  })

  it('keeps a game in progress for later', async () => {
    const { user, unmount } = setUp()
    await setUpGame(user, /Так чи ні/, '5')
    unmount()

    renderRoute('/games/who-am-i')
    await user.click(screen.getByRole('button', { name: 'Продовжити гру' }))
    expect(screen.getByText('Гра до 5')).toBeInTheDocument()
    // The chosen mode is remembered too.
    await user.click(screen.getByRole('button', { name: 'Завершити гру' }))
    await user.click(screen.getByRole('button', { name: 'Змінити налаштування' }))
    expect(screen.getByRole('button', { name: /Так чи ні/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})
