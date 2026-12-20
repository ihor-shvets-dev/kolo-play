import { describe, expect, it } from 'vitest'
import { findDuplicates } from '../../../test/wordBank'
import { CATEGORIES } from '../whoAmI'
import { WORDS } from '.'

describe('who am I word lists', () => {
  it.each(Object.entries(WORDS))('%s offers every category with plenty of words', (_, lists) => {
    expect(Object.keys(lists).sort()).toEqual([...CATEGORIES].sort())
    for (const category of CATEGORIES) expect(lists[category].length).toBeGreaterThanOrEqual(60)
  })

  it.each(Object.entries(WORDS))('%s has at least 1000 words in all', (_, lists) => {
    expect(Object.values(lists).flat().length).toBeGreaterThanOrEqual(1000)
  })

  it.each(Object.entries(WORDS))('%s never repeats a word', (_, lists) => {
    expect(findDuplicates(lists)).toEqual([])
  })

  it('keeps each category about the same size in both languages', () => {
    for (const category of CATEGORIES) {
      const sizes = [WORDS.uk[category].length, WORDS.en[category].length]
      expect(Math.min(...sizes) / Math.max(...sizes)).toBeGreaterThan(0.8)
    }
  })
})
