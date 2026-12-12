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

/** Opens Crocodile with three saved players and starts the game. */
async function startGame() {
  localStorage.setItem('kolo-play.players', JSON.stringify(['Оля', 'Петро', 'Іра']))
  const view = renderRoute('/games/crocodile')
  await view.user.click(screen.getByRole('button', { name: 'Нова гра' }))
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
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Імена гравців мають бути різними.')
  })

  it('starts with a face-down card, the first player acting, and no score', async () => {
    await startGame()

    expect(closedCard()).toBeInTheDocument()
    expect(screen.getByText('Показує: Оля')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Вгадали!' })).not.toBeInTheDocument()
    expect(scores()).toEqual(['Оля0', 'Петро0', 'Іра0'])
  })

  it('reveals an easy word when the card is tapped', async () => {
    const { user } = await startGame()

    await user.click(closedCard())

    expect(WORDS.uk.easy).toContain(shownWord())
    expect(screen.getByText('Легкий рівень')).toBeInTheDocument()
  })

  it('gives the guesser a point and makes them act next', async () => {
    const { user } = await startGame()

    await user.click(closedCard())
    await user.click(screen.getByRole('button', { name: 'Вгадали!' }))
    const sheet = screen.getByRole('dialog', { name: 'Хто вгадав?' })
    expect(within(sheet).queryByRole('button', { name: /Оля/ })).not.toBeInTheDocument()
    await user.click(within(sheet).getByRole('button', { name: /Іра/ }))

    expect(scores()).toEqual(['Оля0', 'Петро0', 'Іра1'])
    expect(screen.getByText('Показує: Іра')).toBeInTheDocument()
    expect(closedCard()).toBeInTheDocument()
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

  it('switches difficulty and draws a word from the new level', async () => {
    const { user } = await startGame()

    await user.click(closedCard())
    await user.click(screen.getByRole('button', { name: 'Складні' }))

    expect(screen.getByRole('button', { name: 'Складні' })).toHaveAttribute('aria-pressed', 'true')
    expect(WORDS.uk.hard).toContain(shownWord())
  })

  it('ends with the winner, then plays again from zero', async () => {
    const { user } = await startGame()

    await user.click(closedCard())
    await user.click(screen.getByRole('button', { name: 'Вгадали!' }))
    await user.click(screen.getByRole('button', { name: /Петро/ }))
    await user.click(screen.getByRole('button', { name: 'Завершити гру' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Петро' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Ще раз із тими ж гравцями' }))
    expect(scores()).toEqual(['Оля0', 'Петро0', 'Іра0'])
  })

  it('remembers the scores and level after a reload', async () => {
    const first = await startGame()
    await first.user.click(screen.getByRole('button', { name: 'Середні' }))
    await first.user.click(closedCard())
    await first.user.click(screen.getByRole('button', { name: 'Вгадали!' }))
    await first.user.click(screen.getByRole('button', { name: /Петро/ }))
    first.unmount()

    renderRoute('/games/crocodile')

    expect(scores()).toEqual(['Оля0', 'Петро1', 'Іра0'])
    expect(screen.getByRole('button', { name: 'Середні' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows English words in English', async () => {
    await i18n.changeLanguage('en')
    const { user } = renderRoute('/games/crocodile')
    await user.click(screen.getByRole('button', { name: 'New game' }))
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
