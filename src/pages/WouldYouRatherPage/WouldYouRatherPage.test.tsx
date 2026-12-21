import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

const PLAYERS = ['Оля', 'Петро', 'Іра']

function setUp() {
  const view = renderRoute('/games/would-you-rather')
  return { ...view, user: userEvent.setup({ advanceTimers: vi.advanceTimersByTime }) }
}
type User = ReturnType<typeof setUp>['user']

/** The two halves of the play screen, the first option first. */
function halves() {
  const [first, second] = screen
    .getAllByRole('button')
    .filter((button) => button.className.includes('half'))
  if (!first || !second) throw new Error('expected two options')
  return { first, second }
}

function settle() {
  act(() => {
    vi.advanceTimersByTime(600)
  })
}

/** Whose turn the heading names. */
function turn(): string {
  const name = PLAYERS.find((player) =>
    screen.getByRole('heading', { level: 1 }).textContent?.includes(player),
  )
  if (!name) throw new Error('no player on turn')
  return name
}

async function toSettings(user: User) {
  await user.click(screen.getByRole('button', { name: 'Нова гра' }))
  for (const [index, name] of PLAYERS.entries()) {
    if (index > 1) await user.click(screen.getByRole('button', { name: /Додати гравця/ }))
    await user.type(screen.getByRole('textbox', { name: `Ім’я гравця ${index + 1}` }), name)
  }
  await user.click(screen.getByRole('button', { name: 'Далі' }))
}

/** Through the settings to the categories, the last step on a phone. */
async function toStart(user: User) {
  await toSettings(user)
  await user.click(screen.getByRole('button', { name: 'Далі' }))
}

describe('WouldYouRatherPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('opens on the intro, then players, settings and categories', async () => {
    const { user } = setUp()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Те чи те')
    await toSettings(user)
    expect(screen.getByRole('button', { name: '10' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('switch', { name: /Перемішувати чергу/ })).not.toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    expect(screen.getByRole('button', { name: /Їжа/ })).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Зняти всі' }))
    expect(screen.getByRole('button', { name: 'Почати' })).toBeDisabled()
    expect(screen.getByRole('alert')).toHaveTextContent('Обери хоча б одну категорію.')
    await user.click(screen.getByRole('button', { name: /Робота й гроші/ }))
    expect(screen.getByRole('button', { name: 'Почати' })).toBeEnabled()

    await user.click(screen.getByRole('button', { name: 'Назад' }))
    await user.click(screen.getByRole('button', { name: 'Назад' }))
    expect(screen.getByRole('textbox', { name: 'Ім’я гравця 3' })).toHaveValue('Іра')
  })

  it('lets every player pick, then shows who answered alike', async () => {
    const { user } = setUp()
    await toStart(user)
    await user.click(screen.getByRole('button', { name: 'Почати' }))

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Оля')
    expect(screen.getByRole('button', { name: 'Назад' })).toBeDisabled()
    const question = halves().first.textContent
    await user.click(halves().first)
    settle()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Петро')
    expect(halves().first.textContent).toBe(question)
    await user.click(screen.getByRole('button', { name: 'Назад' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Оля')

    // Оля and Петро always agree, Іра always disagrees with them.
    for (let pick = 0; pick < 30; pick++) {
      await user.click(turn() === 'Іра' ? halves().second : halves().first)
      settle()
    }

    expect(screen.getByRole('heading', { level: 1, name: 'Хто з ким схожий' })).toBeInTheDocument()
    expect(screen.getByText('Найбільше збігаються').parentElement).toHaveTextContent(
      'Оля і Петро100%',
    )
    expect(screen.getByText('Найменше збігаються').parentElement).toHaveTextContent('Петро і Іра0%')
    const ira = within(screen.getByRole('list'))
      .getAllByRole('listitem')
      .find((item) => item.textContent?.startsWith('Іра'))
    expect(ira).toHaveTextContent('Найближче: Оля, Петро · 0%')

    await user.click(screen.getByRole('button', { name: 'Змінити налаштування' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Хто грає?' })).toBeInTheDocument()
  })

  it('answers with the keyboard, finishes early and leaves with Escape after asking', async () => {
    const { user } = setUp()
    await toStart(user)
    await user.click(screen.getByRole('button', { name: 'Почати' }))
    await user.keyboard('{ArrowLeft}')
    settle()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Петро')
    await user.keyboard('{ArrowRight}')
    settle()
    await user.keyboard('{ArrowDown}')
    settle()
    // The next question starts one seat on.
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Петро')
    const question = halves().first.textContent
    await user.keyboard(' ')
    expect(halves().first.textContent).not.toBe(question)
    // Leaving loses the answers, so it asks first.
    await user.keyboard('{Escape}')
    const dialog = screen.getByRole('alertdialog', { name: 'Вийти з гри?' })
    await user.click(within(dialog).getByRole('button', { name: 'Вийти' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Налаштування гри' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('button', { name: 'Почати' }))
    await user.click(screen.getByRole('button', { name: 'Завершити' }))
    expect(screen.getByText('Цього разу ніхто не відповів на жодне питання.')).toBeInTheDocument()
  })
})
