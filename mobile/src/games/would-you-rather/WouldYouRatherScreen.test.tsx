import { act, fireEvent, screen } from '@testing-library/react-native'
import { renderGame } from '@/test/renderGame'

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }))

/** Picks the first or second option for whoever's turn it is, and waits for the next turn. */
async function choose(index: 0 | 1) {
  const option = screen.getAllByRole('button', { name: /^Choose: / })[index]
  if (!option) throw new Error('no option')
  await fireEvent.press(option)
  await act(() => jest.advanceTimersByTimeAsync(600))
}

describe('Would You Rather on mobile', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    globalThis.localStorage.clear()
  })
  afterEach(() => jest.useRealTimers())

  it('lets each player pick, then shows who answered alike', async () => {
    await renderGame('would-you-rather')
    await press('New game')
    await press('Next')
    await press('10')
    await press('Clear all')
    await press(/For kids/)
    await press('Start')

    expect(screen.getByText('Player 1 picks')).toBeOnTheScreen()
    await choose(0)
    expect(screen.getByText('Player 2 picks')).toBeOnTheScreen()
    await press('Back')
    expect(screen.getByText('Player 1 picks')).toBeOnTheScreen()

    // Both players always take the first option.
    await choose(0)
    await choose(0)
    expect(screen.getByText('Player 2 picks')).toBeOnTheScreen()
    await press('Skip')
    await press('Finish')

    expect(screen.getByRole('header', { name: 'Who thinks alike' })).toBeOnTheScreen()
    expect(screen.getByText('Player 1 and Player 2')).toBeOnTheScreen()
    expect(screen.getByText('100%')).toBeOnTheScreen()
    await press('Settings')
    expect(screen.getByRole('button', { name: 'Start' })).toBeOnTheScreen()
  })
})
