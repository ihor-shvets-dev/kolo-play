import { describe, expect, it } from 'vitest'
import { findDuplicates } from '../../../test/wordBank'
import { LEVELS } from '../../shared/difficulty'
import { WORDS } from '.'

describe('crocodile word lists', () => {
  it.each(Object.entries(WORDS))('%s offers at least 1000 words on every level', (_, words) => {
    for (const level of LEVELS) expect(words[level].length).toBeGreaterThanOrEqual(1000)
  })

  it.each(Object.entries(WORDS))('%s never repeats a word', (_, words) => {
    expect(findDuplicates(words)).toEqual([])
  })
})
