import type { RandomSource } from './shuffle'

/**
 * A `RandomSource` backed by the Web Crypto API. Used where fairness matters
 * to players, like choosing who is the spy.
 */
export const secureRandom: RandomSource = () =>
  (globalThis.crypto.getRandomValues(new Uint32Array(1))[0] ?? 0) / 2 ** 32
