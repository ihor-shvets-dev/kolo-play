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

function setUp() {
  localStorage.setItem('kolo-play.players', JSON.stringify(['Оля', 'Петро']))
  const view = renderRoute('/games/who-am-i')
  return { ...view, user: userEvent.setup({ advanceTimers: vi.advanceTimersByTime }) }
}

describe('WhoAmIPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('offers both modes and an empty scoreboard', () => {
    setUp()
    expect(screen.getByRole('heading', { level: 1, name: 'Хто я?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /На швидкість/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Так чи ні/ })).toBeInTheDocument()
    expect(screen.getByText('Тут з’являться результати кожного раунду.')).toBeInTheDocument()
  })

  it('needs at least one category with words', async () => {
    const { user } = setUp()
    await user.click(screen.getByRole('button', { name: /На швидкість/ }))
    for (const topic of [/Тварини/, /Їжа/, /Предмети/, /Персонажі/]) {
      await user.click(screen.getByRole('button', { name: topic }))
    }
    await user.click(screen.getByRole('button', { name: 'Почати раунд' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Оберіть хоча б одну категорію.')

    await user.click(screen.getByRole('button', { name: /Свої слова/ }))
    await user.click(screen.getByRole('button', { name: 'Почати раунд' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Додайте свої слова')
  })

  it('plays a timed round, lets the guesser fix it and adds it to the scoreboard', async () => {
    const { user } = setUp()
    await user.click(screen.getByRole('button', { name: /На швидкість/ }))
    expect(screen.getByRole('button', { name: 'Оля' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'Почати раунд' }))
    countDown()

    await user.click(screen.getByRole('button', { name: 'Вгадано' }))
    expect(screen.getByText('Вгадано!')).toBeInTheDocument()
    wait(600)
    await user.click(screen.getByRole('button', { name: 'Пропуск' }))
    wait(600)
    await user.click(screen.getByRole('button', { name: 'Завершити раунд' }))
    wait(1400)

    // Two answers plus the word left on screen when the round ended.
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('1Оля: вгадано за раунд')
    const list = within(screen.getByRole('list'))
    expect(list.getAllByRole('button', { pressed: true })).toHaveLength(1)
    const answers = list.getAllByRole('button', { pressed: false })
    expect(answers).toHaveLength(2)
    await user.click(answers[0] as HTMLElement)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^2/)

    await user.click(screen.getByRole('button', { name: 'У меню' }))
    const board = screen.getByRole('region', { name: 'Рахунок вечора' })
    expect(within(board).getByText('Оля')).toBeInTheDocument()
    expect(within(board).getByText('Балів: 2')).toBeInTheDocument()

    // The phone goes to the next player, and the evening ends on the winner.
    await user.click(screen.getByRole('button', { name: /На швидкість/ }))
    expect(screen.getByRole('button', { name: 'Петро' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'Назад' }))
    await user.click(screen.getByRole('button', { name: 'Хто переміг?' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Оля' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    expect(screen.getByText('Тут з’являться результати кожного раунду.')).toBeInTheDocument()
  })

  it('ends a timed round when the clock runs out', async () => {
    const { user } = setUp()
    await user.click(screen.getByRole('button', { name: /На швидкість/ }))
    await user.click(screen.getByRole('button', { name: '30 с' }))
    await user.click(screen.getByRole('button', { name: 'Почати раунд' }))
    countDown()
    expect(screen.getByRole('timer')).toHaveTextContent('0:30')

    for (let second = 0; second < 31; second++) wait(1000)
    expect(screen.getByText('Кінець раунду')).toBeInTheDocument()
    wait(1400)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^0/)
  })

  it('plays yes or no with your own words and reveals the word', async () => {
    const { user } = setUp()
    await user.click(screen.getByRole('button', { name: /Так чи ні/ }))
    for (const topic of [/Тварини/, /Їжа/, /Предмети/, /Персонажі/, /Свої слова/]) {
      await user.click(screen.getByRole('button', { name: topic }))
    }
    await user.type(screen.getByRole('textbox', { name: 'Свої слова' }), 'Бабуся')
    await user.click(screen.getByRole('button', { name: 'Почати раунд' }))
    countDown()

    expect(screen.getByText('Бабуся')).toBeInTheDocument()
    wait(5000)
    await user.click(screen.getByRole('button', { name: 'Вгадано!' }))
    wait(1400)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Оля вгадує за 0:05')
    expect(screen.getByText('Слово було')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Наступне слово' })).toBeInTheDocument()
  })
})
