import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { WORDS } from '../../games/crocodile/words'
import { i18n } from '../../i18n'
import { renderRoute } from '../../test/renderRoute'

const closedCard = () => screen.getByRole('button', { name: /Закрита картка/ })
const openCard = () => screen.getByRole('button', { name: /^Слово: / })
const shownWord = () => openCard().getAttribute('aria-label')?.replace('Слово: ', '')

describe('CrocodilePage', () => {
  it('starts with a face-down card and no answer buttons', () => {
    renderRoute('/games/crocodile')

    expect(screen.getByRole('heading', { level: 1, name: 'Крокодил' })).toBeInTheDocument()
    expect(closedCard()).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Вгадали!' })).not.toBeInTheDocument()
    expect(screen.getByText('Вгадано: 0')).toBeInTheDocument()
  })

  it('reveals an easy word when the card is tapped', async () => {
    const { user } = renderRoute('/games/crocodile')

    await user.click(closedCard())

    expect(WORDS.uk.easy).toContain(shownWord())
    expect(screen.getByText('Легкий рівень')).toBeInTheDocument()
  })

  it('scores a guessed word and hides the card for the next player', async () => {
    const { user } = renderRoute('/games/crocodile')

    await user.click(closedCard())
    await user.click(screen.getByRole('button', { name: 'Вгадали!' }))

    expect(screen.getByText('Вгадано: 1')).toBeInTheDocument()
    expect(closedCard()).toBeInTheDocument()
  })

  it('swaps the word without scoring', async () => {
    const { user } = renderRoute('/games/crocodile')

    await user.click(closedCard())
    const before = shownWord()
    await user.click(screen.getByRole('button', { name: 'Інше слово' }))

    expect(shownWord()).not.toBe(before)
    expect(screen.getByText('Вгадано: 0')).toBeInTheDocument()
  })

  it('switches difficulty and draws a word from the new level', async () => {
    const { user } = renderRoute('/games/crocodile')

    await user.click(closedCard())
    await user.click(screen.getByRole('button', { name: 'Складні' }))

    expect(screen.getByRole('button', { name: 'Складні' })).toHaveAttribute('aria-pressed', 'true')
    expect(WORDS.uk.hard).toContain(shownWord())
  })

  it('starts over with a zero score', async () => {
    const { user } = renderRoute('/games/crocodile')

    await user.click(closedCard())
    await user.click(screen.getByRole('button', { name: 'Вгадали!' }))
    await user.click(screen.getByRole('button', { name: 'Почати заново' }))

    expect(screen.getByText('Вгадано: 0')).toBeInTheDocument()
  })

  it('remembers the score and level after a reload', async () => {
    const first = renderRoute('/games/crocodile')
    await first.user.click(screen.getByRole('button', { name: 'Середні' }))
    await first.user.click(closedCard())
    await first.user.click(screen.getByRole('button', { name: 'Вгадали!' }))
    first.unmount()

    renderRoute('/games/crocodile')

    expect(screen.getByText('Вгадано: 1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Середні' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows English words in English', async () => {
    await i18n.changeLanguage('en')
    const { user } = renderRoute('/games/crocodile')

    await user.click(screen.getByRole('button', { name: /Face-down card/ }))

    const label = screen.getByRole('button', { name: /^Word: / }).getAttribute('aria-label')
    expect(WORDS.en.easy).toContain(label?.replace('Word: ', ''))
  })

  it('plays from a laptop keyboard', async () => {
    const { user } = renderRoute('/games/crocodile')

    await user.keyboard(' ')
    expect(WORDS.uk.easy).toContain(shownWord())

    await user.keyboard('{ArrowUp}')
    expect(screen.getByText('Вгадано: 1')).toBeInTheDocument()
    expect(closedCard()).toBeInTheDocument()

    await user.keyboard(' ')
    const before = shownWord()
    await user.keyboard('{ArrowDown}')
    expect(shownWord()).not.toBe(before)
    expect(screen.getByText('Вгадано: 1')).toBeInTheDocument()
  })

  it('lists its keyboard shortcuts', async () => {
    const { user } = renderRoute('/games/crocodile')

    const hints = screen.getByRole('list', { name: 'Клавіші' })
    expect(hints).toHaveTextContent('Пробілвідкрити картку')

    await user.keyboard(' ')
    expect(hints).toHaveTextContent('↑вгадали')
    expect(hints).toHaveTextContent('↓пропустити')
  })
})
