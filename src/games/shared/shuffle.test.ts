import { describe, expect, it } from 'vitest'
import { shuffle } from './shuffle'

describe('shuffle', () => {
  it('returns a reordered copy with the same items', () => {
    const items = [1, 2, 3, 4, 5]
    const result = shuffle(items, () => 0)

    expect(result).not.toBe(items)
    expect(result).toEqual([2, 3, 4, 5, 1])
    expect([...result].sort()).toEqual(items)
  })

  it('leaves the input untouched', () => {
    const items = ['a', 'b', 'c']
    shuffle(items)
    expect(items).toEqual(['a', 'b', 'c'])
  })
})
