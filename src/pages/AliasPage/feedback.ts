/**
 * Timer beeps and haptic taps, made with the Web Audio API so nothing has to
 * be downloaded. Every call is best effort: browsers without audio or
 * vibration (and tests) simply stay silent.
 */
let context: AudioContext | null = null

/** Call from a tap or click: browsers only allow audio to start after a user gesture. */
export function unlockAudio(): void {
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume()
  } catch {
    context = null
  }
}

export function beep(
  frequency: number,
  seconds = 0.08,
  volume = 0.07,
  type: OscillatorType = 'sine',
) {
  if (!context) return
  try {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const now = context.currentTime
    oscillator.type = type
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(volume, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start(now)
    oscillator.stop(now + seconds + 0.02)
  } catch {
    // No sound is fine.
  }
}

export function vibrate(pattern: number | number[]): void {
  try {
    globalThis.navigator?.vibrate?.(pattern)
  } catch {
    // No vibration is fine.
  }
}

export const sounds = {
  tick: (urgent: boolean) => beep(urgent ? 1040 : 820, 0.06, 0.06),
  count: () => beep(660, 0.08, 0.06),
  go: () => {
    beep(1200, 0.15, 0.08)
    vibrate(30)
  },
  guessed: () => {
    beep(980, 0.09, 0.07)
    beep(1320, 0.12, 0.05)
    vibrate(25)
  },
  skipped: () => {
    beep(300, 0.12, 0.07, 'triangle')
    vibrate([15, 40, 15])
  },
  timeUp: () => {
    beep(440, 0.4, 0.1, 'triangle')
    vibrate([120, 60, 120])
  },
  win: () => {
    beep(660, 0.12)
    setTimeout(() => beep(880, 0.12), 130)
    setTimeout(() => beep(1320, 0.25), 260)
  },
}

export function prefersReducedMotion(): boolean {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}
