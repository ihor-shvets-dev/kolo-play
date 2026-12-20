/**
 * Points to win, the same setting in every game that has one: a number from 1 to
 * `MAX_TARGET`, picked with a stepper or one of the game's presets.
 */
export const MIN_TARGET = 1
export const MAX_TARGET = 200

/** Quick picks for games scored one point at a time. */
export const TARGET_PRESETS = [5, 10, 15, 20] as const

export function clampTarget(value: number): number {
  return Math.min(MAX_TARGET, Math.max(MIN_TARGET, Math.round(value)))
}

/** A saved target, or `fallback` when there is none. */
export function readTarget(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? clampTarget(value) : fallback
}
