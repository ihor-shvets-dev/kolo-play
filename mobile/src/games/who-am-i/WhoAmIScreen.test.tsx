import { act, fireEvent, screen } from '@testing-library/react-native'
import { renderGame } from '@/test/renderGame'

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }))

/** Moves the clock in small steps, so each timer the screen sets after a render fires too. */
async function wait(ms: number) {
  for (let passed = 0; passed < ms; passed += 100) {
    await act(() => jest.advanceTimersByTimeAsync(100))
  }
}

async function setUp(mode: RegExp) {
  await renderGame('who-am-i')
  await press(mode)
  await press('New game')
  await fireEvent.changeText(screen.getByLabelText('Player 1 name'), 'Ann')
  await fireEvent.changeText(screen.getByLabelText('Player 2 name'), 'Bo')
  await press('Next')
  await press('Start the game')
}

describe('Who Am I on mobile', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    globalThis.localStorage.clear()
  })
  afterEach(() => jest.useRealTimers())

  it('plays a lap of yes or no and gives the fastest player the point', async () => {
    await setUp(/^Yes or no/)
    const first = screen.getByRole('header').props.children as string
    const firstName = first.replace(' guesses', '')

    await press('Start the turn')
    await wait(3500)
    await press('Got it!')
    await wait(1500)
    await press('Next')

    await press('Start the turn')
    await wait(3500)
    await press('Give up')
    await wait(1500)
    expect(screen.getByText(`Fastest this lap: ${firstName}, +1 point`)).toBeOnTheScreen()
    await press('Next')

    await press('End the game')
    expect(screen.getByRole('header', { name: firstName })).toBeOnTheScreen()
  })

  it('counts the words guessed against the clock', async () => {
    await setUp(/^Against the clock/)
    await press('Start the turn')
    await wait(3500)
    await press(/Got it/)
    await wait(600)
    await press(/Skip/)
    await wait(600)
    await press('End the turn')
    await wait(1500)

    expect(screen.getByRole('header', { name: '1' })).toBeOnTheScreen()
    expect(screen.getAllByRole('button', { selected: false })).not.toHaveLength(0)
  })
  it('lets the last word be guessed after the clock runs out', async () => {
    await setUp(/^Against the clock/)
    await press('Start the turn')
    await wait(3500 + 61_000)
    expect(screen.getByText('Time’s up. Last word!')).toBeOnTheScreen()
    await press(/Got it/)
    await wait(1500)

    expect(screen.getByRole('header', { name: '1' })).toBeOnTheScreen()
  })
})
