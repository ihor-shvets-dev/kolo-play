import { screen, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { QUESTION_BANK } from '../../games/whos-closer/questions/bank'
import { ukQuestions } from '../../games/whos-closer/questions/uk'
import { renderRoute } from '../../test/renderRoute'

// The first step's button says "New game", the rest say "Next".
const next = () => screen.getByRole('button', { name: /^(Нова гра|Далі)$/ })

async function typeNumber(user: UserEvent, digits: string, confirm: RegExp = /Підтвердити/) {
  for (const digit of digits) await user.click(screen.getByRole('button', { name: digit }))
  await user.click(screen.getByRole('button', { name: confirm }))
}

/** Walks through setup with two named players and own questions, which makes answers predictable. */
async function startOwnQuestionGame(user: UserEvent, mode?: string) {
  if (mode) await user.click(screen.getByRole('button', { name: new RegExp(mode) }))
  await user.click(next())
  const inputs = screen.getAllByRole('textbox')
  await user.type(inputs[0] as HTMLElement, 'Аня')
  await user.type(inputs[1] as HTMLElement, 'Богдан')
  await user.click(next())
  await user.click(next())
  await user.click(screen.getByRole('button', { name: /Власні питання/ }))
  await user.click(screen.getByRole('button', { name: 'Почати гру' }))
}

describe('WhosCloserPage', () => {
  it('explains each mode in a line and lets players pick one', async () => {
    const { user } = renderRoute('/games/whos-closer')

    expect(screen.getByRole('heading', { level: 1, name: /Хто ближче/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Кожен сам за себе/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await user.click(screen.getByRole('button', { name: /Більше \/ менше/ }))
    expect(screen.getByRole('button', { name: /Більше \/ менше/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByText(/інша вирішує: правда більша чи менша/)).toBeInTheDocument()
  })

  it('blocks duplicate player names', async () => {
    const { user } = renderRoute('/games/whos-closer')
    await user.click(next())
    const inputs = screen.getAllByRole('textbox')
    await user.type(inputs[0] as HTMLElement, 'Аня')
    await user.type(inputs[1] as HTMLElement, 'аня')
    await user.click(next())

    expect(screen.getByRole('alert')).toHaveTextContent('Імена гравців мають бути різними.')
  })

  it('needs at least one category', async () => {
    const { user } = renderRoute('/games/whos-closer')
    await user.click(next())
    await user.click(next())
    await user.click(next())
    await user.click(screen.getByRole('button', { name: 'Зняти всі' }))
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Оберіть хоча б одну категорію.')
  })

  it('asks a bank question from the chosen category', async () => {
    const { user } = renderRoute('/games/whos-closer')
    await user.click(next())
    await user.click(next())
    await user.click(next())
    await user.click(screen.getByRole('button', { name: 'Зняти всі' }))
    await user.click(screen.getByRole('button', { name: /Космос і наука/ }))
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))

    const spaceTexts = QUESTION_BANK.filter((entry) => entry.category === 'space').map(
      (entry) => ukQuestions[entry.id].text,
    )
    const question = screen.getByRole('heading', { level: 1 })
    expect(spaceTexts).toContain(question.textContent)
    // Only the player's name, and no scores until everyone has answered.
    expect(screen.getByText(/^Гравець [12]$/)).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Рахунок' })).not.toBeInTheDocument()
  })

  it('plays a closest-wins round with own questions', async () => {
    const { user } = renderRoute('/games/whos-closer')
    await startOwnQuestionGame(user)

    await user.type(screen.getByLabelText(/Текст питання/), 'Скільки чашок кави за день?')
    await typeNumber(user, '5', /До гри/)
    expect(screen.getByRole('heading', { name: 'Скільки чашок кави за день?' })).toBeVisible()

    await typeNumber(user, '4')
    await user.click(screen.getByRole('button', { name: 'Пас' }))

    expect(screen.getByText('Правильна відповідь')).toBeInTheDocument()
    // The answering order is shuffled, so check by points: one answered, one passed.
    const [, results] = screen.getAllByRole('list')
    const rows = within(results as HTMLElement).getAllByRole('listitem')
    expect(rows[0]).toHaveTextContent('+1')
    expect(rows[1]).toHaveTextContent('Пас')
  })

  it('splits the saved players into two teams for more or less', async () => {
    const { user } = renderRoute('/games/whos-closer')
    await user.click(screen.getByRole('button', { name: /Більше \/ менше/ }))
    await user.click(next())

    expect(screen.getByText(/завжди дві команди/)).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Назва команди 1' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Назва команди 2' })).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: 'Назва команди 3' })).not.toBeInTheDocument()
    expect(screen.queryByText('Кількість команд')).not.toBeInTheDocument()
  })

  it('lets the other team call more or less', async () => {
    const { user } = renderRoute('/games/whos-closer')
    await user.click(screen.getByRole('button', { name: /Більше \/ менше/ }))
    await user.click(next())
    for (const [number, name] of [
      [1, 'Аня'],
      [2, 'Богдан'],
    ] as const) {
      const input = screen.getByRole('textbox', { name: `Назва команди ${number}` })
      await user.clear(input)
      await user.type(input, name)
    }
    await user.click(next())
    await user.click(next())
    await user.click(screen.getByRole('button', { name: /Власні питання/ }))
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))

    await typeNumber(user, '100', /До гри/)
    await typeNumber(user, '80')
    await user.click(screen.getByRole('button', { name: /Більша/ }))

    expect(screen.getByText('Вгадано! Бал отримують «Богдан»')).toBeInTheDocument()
  })

  it('ends the game early after confirming', async () => {
    const { user } = renderRoute('/games/whos-closer')
    await startOwnQuestionGame(user)

    await user.click(screen.getByRole('button', { name: 'Завершити гру' }))
    const dialog = screen.getByRole('alertdialog', { name: 'Завершити гру?' })
    await user.click(within(dialog).getByRole('button', { name: 'Завершити' }))

    expect(screen.getByRole('heading', { name: 'Без переможця' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Змінити налаштування' }))
    expect(screen.getByRole('button', { name: /Кожен сам за себе/ })).toBeInTheDocument()
  })

  it('picks up a game in progress after a reload', async () => {
    const first = renderRoute('/games/whos-closer')
    await startOwnQuestionGame(first.user)
    first.unmount()

    renderRoute('/games/whos-closer')
    expect(screen.getByText('Раунд 1', { exact: true })).toBeInTheDocument()
  })
})
