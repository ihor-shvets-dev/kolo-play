import { act } from '@testing-library/react-native'

/**
 * Moves fake timers on in small steps, so timers and animations that start
 * after a render (like the second half of a card flip) run too.
 */
export async function wait(ms: number) {
  for (let passed = 0; passed < ms; passed += 100) {
    await act(() => jest.advanceTimersByTimeAsync(100))
  }
}
