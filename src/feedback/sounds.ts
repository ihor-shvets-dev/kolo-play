import { tone } from './feedback'

/**
 * Festive sounds shared by every game, from a tiny tick to a winner's fanfare.
 * They are synthesised, so they work offline, and stay silent when the
 * player turns sound off in the settings.
 */

// Notes of a C major chord, in hertz, from octave 5 up.
const C5 = 523.25
const E5 = 659.25
const G5 = 783.99
const C6 = 1046.5
const E6 = 1318.51
const G6 = 1567.98
const C7 = 2093
const E7 = 2637.02
const G7 = 3135.96
const C8 = 4186.01

/** A bell: the note plus two quieter overtones that fade faster. */
function bell(frequency: number, at: number, seconds: number, volume: number): void {
  tone({ frequency, at, seconds, volume })
  tone({ frequency: frequency * 2, at, seconds: seconds * 0.6, volume: volume * 0.3 })
  tone({ frequency: frequency * 3, at, seconds: seconds * 0.3, volume: volume * 0.12 })
}

/** A bright brass-like note for the fanfare. */
function horn(frequency: number, at: number, seconds: number, volume: number): void {
  tone({ frequency, at, seconds, volume, type: 'triangle' })
  tone({ frequency, at, seconds: seconds * 0.8, volume: volume * 0.25, type: 'square' })
}

/** Glittering high bells that fall like confetti. */
function sparkle(at: number, notes: readonly number[], volume: number): void {
  notes.forEach((note, index) => bell(note, at + index * 0.07, 0.35, volume))
}

export const sounds = {
  /** A card turns over: a tiny swish. */
  flip: () =>
    tone({ frequency: 520, slideTo: 1400, seconds: 0.07, volume: 0.05, type: 'triangle' }),

  /** Someone earned a point: a bright "ding-ding". */
  point: () => {
    bell(G6, 0, 0.5, 0.07)
    bell(C7, 0.09, 0.7, 0.07)
  },

  /** A big moment, like a word guessed after a long hunt: a quick run up and a sparkle. */
  cheer: () => {
    ;[C6, E6, G6].forEach((note, index) => bell(note, index * 0.07, 0.3, 0.06))
    bell(C7, 0.21, 0.9, 0.08)
    sparkle(0.32, [G7, E7, C8], 0.025)
  },

  /** The game has a winner: a fanfare over a full chord, then falling confetti. */
  win: () => {
    horn(G5, 0, 0.14, 0.07)
    horn(C6, 0.13, 0.14, 0.07)
    horn(E6, 0.26, 0.14, 0.07)
    horn(G6, 0.39, 0.28, 0.08)
    horn(E6, 0.62, 0.12, 0.06)
    horn(G6, 0.74, 1.1, 0.08)
    ;[C5, E5, G5].forEach((note) => horn(note, 0.74, 1.2, 0.035))
    sparkle(0.95, [C8, G7, E7, G7, C7, E7, C7, G6], 0.03)
  },
}
