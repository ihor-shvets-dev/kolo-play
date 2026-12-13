import { Vibration } from 'react-native'

/** Best effort: a phone without a vibration motor (or a test) simply stays still. */
function vibrate(pattern: number | number[]): void {
  try {
    Vibration.vibrate(pattern)
  } catch {
    // No vibration is fine.
  }
}

/**
 * Haptic taps for timed games. The web app also beeps; on a phone a short
 * vibration does the same job without sound files or extra native modules.
 */
export const feedback = {
  tick: () => vibrate(15),
  go: () => vibrate(30),
  guessed: () => vibrate(25),
  skipped: () => vibrate([0, 15, 40, 15]),
  timeUp: () => vibrate([0, 120, 60, 120]),
}
