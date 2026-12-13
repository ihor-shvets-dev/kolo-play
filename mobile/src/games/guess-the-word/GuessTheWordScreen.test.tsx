import { fireEvent, screen } from '@testing-library/react-native'
import { renderGame } from '@/test/renderGame'

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }))

describe('Guess the Word on mobile', () => {
  beforeEach(() => globalThis.localStorage.clear())

  it('guesses a made-up word letter by letter and scores it', async () => {
    await renderGame('guess-the-word')
    await press('New game')
    await fireEvent.changeText(screen.getByLabelText('Player 1 name'), 'Ann')
    await fireEvent.changeText(screen.getByLabelText('Player 2 name'), 'Bo')
    await press('Next')
    await press(/Make up a word/)
    await fireEvent.changeText(screen.getByLabelText('Word'), 'cat')
    await press('Play this word')

    await press('Z')
    expect(screen.getByRole('button', { name: 'Z' })).toBeDisabled()
    for (const letter of ['C', 'A', 'T']) await press(letter)

    expect(screen.getByRole('header', { name: 'Got it!' })).toBeOnTheScreen()
    await press('Who guessed it?')
    await press('Bo')
    await press('End game')
    expect(screen.getByRole('header', { name: 'Bo' })).toBeOnTheScreen()
  })

  it('deals a word from the themes', async () => {
    await renderGame('guess-the-word')
    await press('New game')
    await press('Next')
    await press('Start game')
    expect(screen.getByLabelText('Letters')).toBeOnTheScreen()
  })
})
