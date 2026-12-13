import { act, fireEvent, screen } from '@testing-library/react-native'
import { renderGame } from '@/test/renderGame'

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }))

/** The card flips in two quick halves; let them finish. */
async function flip(name: RegExp) {
  await press(name)
  await act(() => jest.advanceTimersByTimeAsync(1000))
}

describe('Spy on mobile', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    globalThis.localStorage.clear()
  })
  afterEach(() => jest.useRealTimers())

  it('deals a card to every player, with exactly one spy', async () => {
    await renderGame('spy')
    await press('New game')
    for (const [index, name] of ['Ann', 'Bo', 'Cy'].entries()) {
      await fireEvent.changeText(screen.getByLabelText(`Player ${index + 1} name`), name)
    }
    await press('Next')
    await press('Deal the cards')

    let spies = 0
    for (const name of ['Ann', 'Bo', 'Cy']) {
      await flip(new RegExp(`^${name}’s card`))
      if (screen.queryByRole('button', { name: 'You are the spy' })) spies++
      await flip(/^(You are the spy|Location: )/)
    }

    expect(spies).toBe(1)
    expect(screen.getByText('Cards dealt')).toBeOnTheScreen()
    await press('Show the location and spies')
    await press('Game over? Tap again')
    expect(screen.getByText(/^Spy: (Ann|Bo|Cy)$/)).toBeOnTheScreen()
  })
})
