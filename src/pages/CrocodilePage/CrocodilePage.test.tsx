import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { WORDS } from '../../games/crocodile/words'
import { i18n } from '../../i18n'
import { renderRoute } from '../../test/renderRoute'

const closedCard = () => screen.getByRole('button', { name: /Закрита картка/ })
const openCard = () => screen.getByRole('button', { name: /^Слово: / })
const shownWord = () => openCard().getAttribute('aria-label')?.replace('Слово: ', '')
const scores = () =>
  within(screen.getByRole('list', { name: 'Рахунок' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent)

/** Opens Crocodile with three saved players and starts the game at `difficulty`. */
async function startGame(difficulty?: RegExp) {
  localStorage.setItem('razom.players', JSON.stringify(['Оля', 'Петро', 'Іра']))
  const view = renderRoute('/games/crocodile')
  await view.user.click(screen.getByRole('button', { name: 'Нова гра' }))
  await view.user.click(screen.getByRole('button', { name: 'Далі' }))
  if (difficulty) await view.user.click(screen.getByRole('button', { name: difficulty }))
  await view.user.click(screen.getByRole('button', { name: 'Почати гру' }))
  return view
}

describe('CrocodilePage', () => {
  it('starts from the shared player list and needs three players', async () => {
    const { user } = renderRoute('/games/crocodile')

    expect(screen.getByRole('heading', { level: 1, name: 'Крокодил' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    expect(screen.getAllByRole('textbox')).toHaveLength(3)
    await user.type(screen.getByRole('textbox', { name: 'Ім’я гравця 1' }), 'Оля')
    await user.type(screen.getByRole('textbox', { name: 'Ім’я гравця 2' }), 'оля')
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Імена гравців мають бути різними.')
  })

  it('starts with a face-down card, the first player acting, and no score', async () => {
    await startGame()

    expect(closedCard()).toBeInTheDocument()
    expect(screen.getByText('Показує: Оля · Гра до 10')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Вгадали!' })).not.toBeInTheDocument()
    expect(scores()).toEqual(['Оля0', 'Петро0', 'Іра0'])
  })

  it('reveals an easy word when the card is tapped', async () => {
    const { user } = await startGame()

    await user.click(closedCard())

    expect(WORDS.uk.easy).toContain(shownWord())
    expect(screen.getByText('Легкий рівень')).toBeInTheDocument()
  })

  it('hides the word on a second tap and shows the same one again', async () => {
    const { user } = await startGame()

    await user.click(closedCard())
    const word = shownWord()
    await user.click(openCard())
    expect(closedCard()).toHaveAccessibleName(/Слово сховано/)
    // The table can still guess while the card lies face down.
    expect(screen.getByRole('button', { name: 'Вгадали!' })).toBeInTheDocument()

    await user.click(closedCard())
    expect(shownWord()).toBe(word)
  })

  it('gives the guesser a point and makes them act next', async () => {
    const { user } = await startGame()

    await user.click(closedCard())
    await user.click(screen.getByRole('button', { name: 'Вгадали!' }))
    const sheet = screen.getByRole('dialog', { name: 'Хто вгадав?' })
    expect(within(sheet).queryByRole('button', { name: /Оля/ })).not.toBeInTheDocument()
    await user.click(within(sheet).getByRole('button', { name: /Іра/ }))

    expect(scores()).toEqual(['Оля0', 'Петро0', 'Іра1'])
    expect(screen.getByText(/^Показує: Іра/)).toBeInTheDocument()
    expect(closedCard()).toBeInTheDocument()
  })

  it('ends on the winner once someone reaches the points to win', async () => {
    localStorage.setItem('razom.players', JSON.stringify(['Оля', 'Петро', 'Іра']))
    const { user } = renderRoute('/games/crocodile')
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('button', { name: 'Менше: Бали для перемоги' }))
    await user.click(screen.getByRole('button', { name: '5' }))
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))
    expect(screen.getByText('Показує: Оля · Гра до 5')).toBeInTheDocument()

    // Petro and Olia take turns guessing each other's words: Petro gets there first.
    for (let turn = 0; turn < 9; turn++) {
      await user.click(closedCard())
      await user.click(screen.getByRole('button', { name: 'Вгадали!' }))
      const sheet = screen.getByRole('dialog', { name: 'Хто вгадав?' })
      await user.click(within(sheet).getByRole('button', { name: turn % 2 ? /Оля/ : /Петро/ }))
    }
    expect(screen.getByRole('heading', { level: 1, name: 'Петро' })).toBeInTheDocument()
  })

  it('keeps the word open when picking the guesser is cancelled', async () => {
    const { user } = await startGame()

    await user.click(closedCard())
    await user.click(screen.getByRole('button', { name: 'Вгадали!' }))
    await user.click(screen.getByRole('button', { name: 'Скасувати' }))

    expect(openCard()).toBeInTheDocument()
    expect(scores()).toEqual(['Оля0', 'Петро0', 'Іра0'])
  })

  it('swaps the word without scoring', async () => {
    const { user } = await startGame()

    await user.click(closedCard())
    const before = shownWord()
    await user.click(screen.getByRole('button', { name: 'Інше слово' }))

    expect(shownWord()).not.toBe(before)
  })

  it('picks the word difficulty in the settings', async () => {
    const { user } = await startGame(/Складні/)

    await user.click(closedCard())
    expect(WORDS.uk.hard).toContain(shownWord())
    expect(screen.getByText('Складний рівень')).toBeInTheDocument()
  })

  it('mixes all levels and names the level of each word', async () => {
    const { user } = await startGame(/Мікс/)

    await user.click(closedCard())
    const word = shownWord() ?? ''
    const level = (['easy', 'medium', 'hard'] as const).find((key) => WORDS.uk[key].includes(word))
    const names = { easy: 'Легкий рівень', medium: 'Середній рівень', hard: 'Складний рівень' }
    expect(level && screen.getByText(names[level])).toBeInTheDocument()
  })

  it('plays in teams against the clock', async () => {
    const { user } = renderRoute('/games/crocodile')
    await user.click(screen.getByRole('button', { name: /Команди/ }))
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Команди' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    expect(screen.getByRole('button', { name: /Мікс/ })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))

    expect(screen.getByText('Показує команда')).toBeInTheDocument()
  })

  it('ends with the winner, then plays again from zero', async () => {
    const { user } = await startGame()

    await user.click(closedCard())
    await user.click(screen.getByRole('button', { name: 'Вгадали!' }))
    await user.click(screen.getByRole('button', { name: /Петро/ }))
    await user.click(screen.getByRole('button', { name: 'Завершити гру' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Петро' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Грати ще раз' }))
    expect(scores()).toEqual(['Оля0', 'Петро0', 'Іра0'])

    // Changing the settings goes back to the first screen, where the mode is picked.
    await user.click(screen.getByRole('button', { name: 'Завершити гру' }))
    await user.click(screen.getByRole('button', { name: 'Змінити налаштування' }))
    expect(screen.getByRole('button', { name: /Команди/ })).toBeInTheDocument()
  })

  it('remembers the scores and difficulty after a reload', async () => {
    const first = await startGame(/Середні/)
    await first.user.click(closedCard())
    await first.user.click(screen.getByRole('button', { name: 'Вгадали!' }))
    await first.user.click(screen.getByRole('button', { name: /Петро/ }))
    first.unmount()

    const { user } = renderRoute('/games/crocodile')

    expect(scores()).toEqual(['Оля0', 'Петро1', 'Іра0'])
    await user.click(closedCard())
    expect(WORDS.uk.medium).toContain(shownWord())
  })

  it('shows English words in English', async () => {
    await i18n.changeLanguage('en')
    const { user } = renderRoute('/games/crocodile')
    await user.click(screen.getByRole('button', { name: 'New game' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: 'Start game' }))

    await user.click(screen.getByRole('button', { name: /Face-down card/ }))

    const label = screen.getByRole('button', { name: /^Word: / }).getAttribute('aria-label')
    expect(WORDS.en.easy).toContain(label?.replace('Word: ', ''))
  })

  it('plays from a laptop keyboard', async () => {
    const { user } = await startGame()

    await user.keyboard(' ')
    expect(WORDS.uk.easy).toContain(shownWord())

    const before = shownWord()
    await user.keyboard('{ArrowDown}')
    expect(shownWord()).not.toBe(before)

    await user.keyboard('{ArrowUp}')
    const sheet = screen.getByRole('dialog', { name: 'Хто вгадав?' })
    await user.click(within(sheet).getByRole('button', { name: /Петро/ }))
    expect(scores()).toEqual(['Оля0', 'Петро1', 'Іра0'])
    expect(closedCard()).toBeInTheDocument()
  })

  it('lists its keyboard shortcuts', async () => {
    const { user } = await startGame()

    const hints = screen.getByRole('list', { name: 'Клавіші' })
    expect(hints).toHaveTextContent('Пробілвідкрити картку')

    await user.keyboard(' ')
    expect(hints).toHaveTextContent('↑вгадали')
    expect(hints).toHaveTextContent('↓пропустити')
  })
})
