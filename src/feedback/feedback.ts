import { getSettings } from '../settings/useSettings'

/**
 * Beeps and haptic taps shared by every game. Sounds are made with the Web
 * Audio API, so nothing has to be downloaded. Each call checks the player's
 * settings and is best effort: browsers without audio or vibration (and
 * tests) simply stay silent.
 */
let context: AudioContext | null = null

/**
 * Browsers only allow audio to start after a user gesture, so main.tsx calls
 * this on every tap. It is cheap once the audio is running.
 */
export function unlockAudio(): void {
  if (!getSettings().sound) return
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
): void {
  if (!context || !getSettings().sound) return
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

/** iPhones and most desktops cannot vibrate, so the setting is hidden there. */
export const canVibrate = typeof globalThis.navigator?.vibrate === 'function'

export function vibrate(pattern: number | number[]): void {
  if (!getSettings().vibration) return
  try {
    globalThis.navigator?.vibrate?.(pattern)
  } catch {
    // No vibration is fine.
  }
}

export function prefersReducedMotion(): boolean {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}
