import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

async function playOwnWord(word: string) {
  const view = renderRoute('/games/guess-the-word')
  await view.user.click(screen.getByRole('button', { name: /Загадати своє слово/ }))
  await view.user.type(screen.getByLabelText('Слово'), word)
  await view.user.click(screen.getByRole('button', { name: 'Почати гру' }))
  return view
}

describe('GuessTheWordPage', () => {
  it('starts on the theme menu and deals a word from a theme', async () => {
    const { user } = renderRoute('/games/guess-the-word')

    expect(screen.getByRole('heading', { level: 1, name: 'Вгадай слово' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Тварини/ }))

    expect(screen.getByText(/Тема:/)).toHaveTextContent('Тема: Тварини')
    expect(
      within(screen.getByRole('group', { name: 'Літери' })).getAllByRole('button'),
    ).toHaveLength(33)
  })

  it('opens right letters, counts misses and celebrates the solved word', async () => {
    const { user } = await playOwnWord('мама')

    await user.click(screen.getByRole('button', { name: 'М' }))
    await user.click(screen.getByRole('button', { name: 'Б' }))
    expect(screen.getByRole('button', { name: 'Б' })).toBeDisabled()
    expect(screen.getByText('Помилки')).toHaveTextContent('Помилки 1')

    await user.keyboard('а')
    expect(screen.getByRole('heading', { name: 'Вгадали!' })).toBeInTheDocument()
    expect(screen.getByText('Слово «МАМА». Помилок по дорозі: 1.')).toBeInTheDocument()
  })

  it('maps laptop keys to Ukrainian letters without switching layout', async () => {
    const { user } = await playOwnWord('фа')
    await user.keyboard('af')
    expect(screen.getByRole('heading', { name: 'Без жодної помилки!' })).toBeInTheDocument()
  })

  it('lets the host open the whole word', async () => {
    const { user } = await playOwnWord('кіт')
    await user.click(screen.getByRole('button', { name: 'Ведучому' }))
    await user.click(screen.getByRole('button', { name: 'Вгадали все слово' }))

    expect(screen.getByRole('heading', { name: 'Вгадали все слово!' })).toBeInTheDocument()
  })

  it('rejects own words that are too short or have other characters', async () => {
    const { user } = renderRoute('/games/guess-the-word')
    await user.click(screen.getByRole('button', { name: /Загадати своє слово/ }))
    await user.type(screen.getByLabelText('Слово'), 'я')
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Введіть слово щонайменше з двох літер.')

    await user.type(screen.getByLabelText('Слово'), 'к2')
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Можна лише літери')
  })
})
