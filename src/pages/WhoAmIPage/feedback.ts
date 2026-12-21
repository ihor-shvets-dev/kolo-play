import { beep, vibrate } from '../../feedback/feedback'

/**
 * Who Am I's beeps and haptic taps (the settings dialog can mute either), and
 * keeping the screen on while the word is on show. All best
 * effort: browsers without these features (and tests) simply skip them.
 */
export const sounds = {
  count: () => beep(520, 0.12, 0.08),
  go: () => beep(880, 0.25, 0.08),
  tick: () => beep(1000, 0.05, 0.05, 'square'),
  guessed: () => {
    beep(660, 0.1, 0.08)
    setTimeout(() => beep(990, 0.16, 0.08), 90)
    vibrate(60)
  },
  missed: () => {
    beep(200, 0.22, 0.06, 'square')
    vibrate([30, 40, 30])
  },
  timeUp: () => {
    beep(300, 0.5, 0.1, 'sawtooth')
    vibrate(300)
  },
}

let wakeLock: WakeLockSentinel | null = null

/** The word is shown to the other players for a whole round, so keep the screen on. */
export async function enterStage(): Promise<void> {
  try {
    wakeLock = (await globalThis.navigator?.wakeLock?.request('screen')) ?? null
  } catch {
    wakeLock = null
  }
}

export function leaveStage(): void {
  void wakeLock?.release().catch(() => undefined)
  wakeLock = null
}
