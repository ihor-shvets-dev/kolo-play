import { describe, expect, it } from 'vitest'
import { clampTarget, MAX_TARGET, readTarget } from './target'

describe('points to win', () => {
  it('keeps the target a whole number in range', () => {
    expect(clampTarget(0)).toBe(1)
    expect(clampTarget(7.4)).toBe(7)
    expect(clampTarget(10_000)).toBe(MAX_TARGET)
  })

  it('reads a saved target, falling back when it is missing or broken', () => {
    expect(readTarget(15, 10)).toBe(15)
    expect(readTarget(-3, 10)).toBe(1)
    expect(readTarget('15', 10)).toBe(10)
    expect(readTarget(Number.NaN, 10)).toBe(10)
    expect(readTarget(undefined, 10)).toBe(10)
  })
})
