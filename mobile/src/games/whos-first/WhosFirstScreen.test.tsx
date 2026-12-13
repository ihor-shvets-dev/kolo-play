import { fireEvent, screen } from '@testing-library/react-native'
import { ALPHABETS } from '@shared/games/whos-first/alphabets'
import { renderGame } from '@/test/renderGame'
import { wait } from '@/test/wait'

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }))

describe("Who's First on mobile", () => {
  beforeEach(() => {
    jest.useFakeTimers()
    globalThis.localStorage.clear()
  })
  afterEach(() => jest.useRealTimers())

  it('opens a letter and a category, gives the point and ends at the target', async () => {
    await renderGame('whos-first')
    await press('New game')
    await fireEvent.changeText(screen.getByLabelText('Player 1 name'), 'Ann')
    await fireEvent.changeText(screen.getByLabelText('Player 2 name'), 'Bo')
    await press('Next')
    await press('5')
    await press('Start the game')

    await press('Open the letter')
    await wait(700)
    const letter = screen.getByText(/^[A-Z]$/)
    expect(ALPHABETS.en.common).toContain(letter.props.children)
    await press('Open the category')
    await wait(700)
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
