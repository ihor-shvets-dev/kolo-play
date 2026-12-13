import { act, fireEvent, screen } from '@testing-library/react-native'
import { renderGame } from '@/test/renderGame'

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }))

describe('Would You Rather on mobile', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    globalThis.localStorage.clear()
  })
  afterEach(() => jest.useRealTimers())

  it('plays a question, skips one and lists the choice at the end', async () => {
    await renderGame('would-you-rather')
    await press('New game')
    await press('Clear all')
    await press(/For kids/)
    await press('Start')

    const [top] = screen.getAllByRole('button', { name: /^Choose: / })
    const option = String(top?.props.accessibilityLabel).replace('Choose: ', '')
    await press(`Choose: ${option}`)
    await act(() => jest.advanceTimersByTimeAsync(600))
    await press('Back')
    expect(screen.getByRole('button', { name: `Choose: ${option}` })).toBeOnTheScreen()
    await press(`Choose: ${option}`)
    await act(() => jest.advanceTimersByTimeAsync(600))

    while (screen.queryByRole('header', { name: 'Done' }) === null) await press('Skip')
    expect(screen.getByText(option)).toBeOnTheScreen()
    await press('Categories')
    expect(screen.getByRole('button', { name: 'Start' })).toBeOnTheScreen()
  })
})
