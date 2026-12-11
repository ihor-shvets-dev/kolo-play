/**
 * Beeps, haptic taps and keeping the screen on, all best effort: browsers
 * without these features (and tests) simply skip them. Sounds are made with
 * the Web Audio API, so nothing has to be downloaded.
 */
let context: AudioContext | null = null

/** Call from a tap: browsers only allow audio to start after a user gesture. */
export function unlockAudio(): void {
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume()
  } catch {
    context = null
  }
}

function beep(frequency: number, seconds: number, volume = 0.08, type: OscillatorType = 'sine') {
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

function vibrate(pattern: number | number[]): void {
  try {
    globalThis.navigator?.vibrate?.(pattern)
  } catch {
    // No vibration is fine.
  }
}

export const sounds = {
  count: () => beep(520, 0.12),
  go: () => beep(880, 0.25),
  tick: () => beep(1000, 0.05, 0.05, 'square'),
  guessed: () => {
    beep(660, 0.1)
    setTimeout(() => beep(990, 0.16), 90)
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

/**
 * The word is shown to the other players for a whole round, so keep the
 * screen on and, where the browser allows it, go full screen in landscape.
 */
export async function enterStage(): Promise<void> {
  try {
    wakeLock = (await globalThis.navigator?.wakeLock?.request('screen')) ?? null
  } catch {
    wakeLock = null
  }
  try {
    if (document.fullscreenEnabled && !document.fullscreenElement) {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
    }
    const orientation = globalThis.screen?.orientation as
      (ScreenOrientation & { lock?: (orientation: string) => Promise<void> }) | undefined
    await orientation?.lock?.('landscape')
  } catch {
    // Full screen is a nice extra, not a requirement.
  }
}

export function leaveStage(): void {
  void wakeLock?.release().catch(() => undefined)
  wakeLock = null
  try {
    globalThis.screen?.orientation?.unlock?.()
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
  } catch {
    // Nothing to undo.
  }
}
