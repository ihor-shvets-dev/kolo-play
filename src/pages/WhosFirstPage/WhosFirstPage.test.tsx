import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

async function startGame(names: string[], target?: number) {
  const view = renderRoute('/games/whos-first')
  const { user } = view
  await user.click(screen.getByRole('button', { name: 'Нова гра' }))
  for (const [index, name] of names.entries()) {
    if (index >= 2) await user.click(screen.getByRole('button', { name: /Додати гравця/ }))
    await user.type(screen.getByRole('textbox', { name: `Ім’я гравця ${index + 1}` }), name)
  }
  await user.click(screen.getByRole('button', { name: 'Далі' }))
  if (target) await user.click(screen.getByRole('button', { name: String(target) }))
  await user.click(screen.getByRole('button', { name: 'Далі' }))
  await user.click(screen.getByRole('button', { name: 'Почати гру' }))
  return view
}

describe('WhosFirstPage', () => {
  it('needs different names and at least one category group', async () => {
    const { user } = renderRoute('/games/whos-first')
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    await user.type(screen.getByRole('textbox', { name: 'Ім’я гравця 1' }), 'Оля')
    await user.type(screen.getByRole('textbox', { name: 'Ім’я гравця 2' }), 'оля')
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Імена гравців мають бути різними.')

    await user.type(screen.getByRole('textbox', { name: 'Ім’я гравця 2' }), 'на')
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('button', { name: 'Зняти всі' }))
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Оберіть хоча б одну групу категорій.')

    await user.click(screen.getByRole('button', { name: /Географія/ }))
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Раунд 1' })).toBeInTheDocument()
  })

  it('opens the letter, then the category, and gives a point', async () => {
    const { user } = await startGame(['Оля', 'Петро'])

    expect(screen.getByRole('heading', { level: 1, name: 'Раунд 1' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Спершу відкрийте літеру/ })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Відкрити літеру' }))
    await user.click(screen.getByRole('button', { name: 'Відкрити категорію' }))
    expect(screen.getByRole('button', { name: 'Замінити категорію' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Хто перший?' }))
    const sheet = screen.getByRole('dialog', { name: 'Хто сказав першим?' })
    await user.click(within(sheet).getByRole('button', { name: /Петро/ }))

    expect(screen.getByRole('heading', { level: 1, name: 'Раунд 2' })).toBeInTheDocument()
    const scores = within(screen.getByRole('list', { name: 'Рахунок' })).getAllByRole('listitem')
    expect(scores[1]).toHaveTextContent('Петро1')
  })

  it('crowns the first player to reach the target, and the point can be undone', async () => {
    const { user } = await startGame(['Оля', 'Петро', 'Іра'], 5)
    for (let round = 0; round < 5; round++) {
      await user.click(screen.getByRole('button', { name: 'Відкрити літеру' }))
      await user.click(screen.getByRole('button', { name: 'Відкрити категорію' }))
      await user.keyboard('3')
    }

    expect(screen.getByRole('heading', { level: 1, name: 'Іра' })).toBeInTheDocument()
    expect(screen.getByText('Переможець')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Скасувати останній бал' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Раунд 5' })).toBeInTheDocument()
  })

  it('can end early and go back to the game', async () => {
    const { user } = await startGame(['Оля', 'Петро'])
    await user.click(screen.getByRole('button', { name: 'Завершити гру' }))
    await user.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Завершити' }),
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Без переможця' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Повернутися до гри' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Раунд 1' })).toBeInTheDocument()
  })

  it('remembers a game in progress', async () => {
    const first = await startGame(['Оля', 'Петро'])
    await first.user.click(screen.getByRole('button', { name: 'Відкрити літеру' }))
    first.unmount()

    renderRoute('/games/whos-first')
    expect(screen.getByRole('button', { name: 'Відкрити категорію' })).toBeInTheDocument()
  })
})
