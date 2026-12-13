import { fireEvent, screen } from '@testing-library/react-native'
import { ALPHABETS } from '@shared/games/whos-first/alphabets'
import { renderGame } from '@/test/renderGame'

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }))

describe("Who's First on mobile", () => {
  beforeEach(() => globalThis.localStorage.clear())

  it('opens a letter and a category, gives the point and ends at the target', async () => {
    await renderGame('whos-first')
    await press('New game')
    await fireEvent.changeText(screen.getByLabelText('Player 1 name'), 'Ann')
    await fireEvent.changeText(screen.getByLabelText('Player 2 name'), 'Bo')
    await press('Next')
    await press('5')
    await press('Start the game')

    await press('Open the letter')
    const letter = screen.getByText(/^[A-Z]$/)
    expect(ALPHABETS.en.common).toContain(letter.props.children)
    await press('Open the category')
    await press('Who was first?')
    await press('Bo')
    expect(screen.getByText('Round 2')).toBeOnTheScreen()

    await press('End the game')
    await press('End game')
    expect(screen.getByRole('header', { name: 'Bo' })).toBeOnTheScreen()
    await press('Back to the game')
    expect(screen.getByText('Round 2')).toBeOnTheScreen()
  })
})
