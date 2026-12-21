import { getSettings } from '../settings/useSettings'

/**
 * Beeps shared by every game. Sounds are made with the Web Audio API, so
 * nothing has to be downloaded. Each call checks the player's settings and is
 * best effort: browsers without audio (and tests) simply stay silent.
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

export interface Tone {
  frequency: number
  /** How long the note rings, in seconds. */
  seconds?: number
  volume?: number
  type?: OscillatorType
  /** Delay before the note starts, in seconds, so a melody is timed by the audio clock. */
  at?: number
  /** Where the pitch slides to by the end of the note, for swishes and pops. */
  slideTo?: number
}

/** Plays one note that fades out, like a struck bell. */
export function tone({
  frequency,
  seconds = 0.08,
  volume = 0.07,
  type = 'sine',
  at = 0,
  slideTo,
}: Tone): void {
  if (!context || !getSettings().sound) return
  try {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const start = context.currentTime + at
    const end = start + seconds
    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, start)
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, end)
    // A few milliseconds of fade-in keeps the note from clicking.
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.005)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start(start)
    oscillator.stop(end + 0.02)
  } catch {
    // No sound is fine.
  }
}

export function beep(
  frequency: number,
  seconds = 0.08,
  volume = 0.07,
  type: OscillatorType = 'sine',
): void {
  tone({ frequency, seconds, volume, type })
}

export function prefersReducedMotion(): boolean {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}
