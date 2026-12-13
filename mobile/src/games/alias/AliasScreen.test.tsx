import { act, fireEvent, screen } from '@testing-library/react-native'
import { renderGame } from '@/test/renderGame'

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }))
/** Moves the clock in small steps, so each timer the screen sets after a render fires too. */
async function wait(ms: number) {
  for (let passed = 0; passed < ms; passed += 100) {
    await act(() => jest.advanceTimersByTimeAsync(100))
  }
}

describe('Alias on mobile', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    globalThis.localStorage.clear()
  })
  afterEach(() => jest.useRealTimers())

  it('plays a timed round, reviews it and passes the turn', async () => {
    await renderGame('alias')
    await press('New game')
    await fireEvent.changeText(screen.getByLabelText('Team 1 name'), 'Owls')
    await fireEvent.changeText(screen.getByLabelText('Team 2 name'), 'Foxes')
    await press('Next')
    await press('30 s')
    await press('Start the game')

    expect(screen.getByRole('header', { name: 'Owls' })).toBeOnTheScreen()
    await press('Start the round')
    await wait(3000) // 3, 2, 1

    await press(/Got it/)
    await wait(500)
    await press(/Skip/)
    await wait(500)
    await wait(30_000) // the clock runs out, the last word stays
    expect(screen.getByText('Last word')).toBeOnTheScreen()
    await press(/Got it/)
    await wait(500)

    expect(screen.getByText('Round over')).toBeOnTheScreen()
    expect(screen.getAllByRole('button', { name: /, (guessed|skipped)$/ })).toHaveLength(2)
    await press('Owls')
    await press('Count it')
    expect(screen.getByRole('header', { name: 'Foxes' })).toBeOnTheScreen()

    await press('End the game')
    expect(screen.getByText('The winner is')).toBeOnTheScreen()
  })
})
