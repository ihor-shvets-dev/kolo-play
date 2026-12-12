import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QUESTIONS } from '../../games/would-you-rather/questions'
import { renderRoute } from '../../test/renderRoute'

const time = QUESTIONS.uk.time.length

function setUp() {
  const view = renderRoute('/games/would-you-rather')
  return { ...view, user: userEvent.setup({ advanceTimers: vi.advanceTimersByTime }) }
}

/** The two halves of the play screen, top first. */
function halves() {
  const [top, bottom] = screen
    .getAllByRole('button')
    .filter((button) => button.className.includes('half'))
  if (!top || !bottom) throw new Error('expected two options')
  return { top, bottom }
}

async function chooseTop(user: ReturnType<typeof setUp>['user']) {
  await user.click(halves().top)
  act(() => {
    vi.advanceTimersByTime(600)
  })
}

describe('WouldYouRatherPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('opens on the rules, then picks categories on their own step', async () => {
    const { user } = setUp()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Течи те')
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    expect(screen.getByRole('button', { name: /Їжа/ })).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Зняти всі' }))
    expect(screen.getByRole('button', { name: 'Почати' })).toBeDisabled()
    expect(screen.getByRole('alert')).toHaveTextContent('Обери хоча б одну категорію.')
    await user.click(screen.getByRole('button', { name: /Робота й гроші/ }))
    expect(screen.getByRole('button', { name: 'Почати' })).toBeEnabled()
  })

  it('plays one category through and lists the choices', async () => {
    const { user } = setUp()
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    await user.click(screen.getByRole('button', { name: 'Зняти всі' }))
    await user.click(screen.getByRole('button', { name: /Час і світ/ }))
    await user.click(screen.getByRole('button', { name: 'Почати' }))

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Час і світ')
    expect(screen.getByRole('button', { name: 'Назад' })).toBeDisabled()
    const picked = halves().top.textContent
    await chooseTop(user)
    const second = halves().top.textContent
    expect(second).not.toBe(picked)

    await user.click(screen.getByRole('button', { name: 'Пропустити' }))
    await user.click(screen.getByRole('button', { name: 'Назад' }))
    expect(halves().top.textContent).toBe(second)

    for (let question = 2; question <= time; question++) await chooseTop(user)

    expect(screen.getByRole('heading', { level: 1, name: 'Готово' })).toBeInTheDocument()
    expect(screen.getByText(`Обрано: ${time}. Пропущено: 0.`)).toBeInTheDocument()
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(time)
    expect(screen.getAllByText(picked ?? '')[0]).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Категорії' }))
    expect(screen.getByRole('button', { name: /Час і світ/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('answers with the keyboard and leaves with Escape', async () => {
    const { user } = setUp()
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    await user.click(screen.getByRole('button', { name: 'Почати' }))
    const first = halves().top.textContent
    await user.keyboard('{ArrowDown}')
    act(() => {
      vi.advanceTimersByTime(600)
    })
    const second = halves().top.textContent
    expect(second).not.toBe(first)
    await user.keyboard('{ArrowRight}')
    expect(halves().top.textContent).not.toBe(second)
    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: 'Почати' })).toBeInTheDocument()
  })
})
