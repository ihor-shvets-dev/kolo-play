import { describe, expect, it } from 'vitest'
import type { Language } from '../../../i18n/language'
import { findDuplicates } from '../../../test/wordBank'
import { ALPHABETS } from '../alphabets'
import { checkOwnWord, THEMES } from '../guessTheWord'
import { WORDS } from '.'

const languages = Object.keys(WORDS) as Language[]

describe('guess the word lists', () => {
  it.each(languages)('%s offers every theme with plenty of words', (language) => {
    const bank = WORDS[language]
    expect(Object.keys(bank).sort()).toEqual([...THEMES].sort())
    for (const theme of THEMES) expect(bank[theme].length).toBeGreaterThanOrEqual(55)
  })

  it.each(languages)('%s never repeats a word', (language) => {
    expect(findDuplicates(WORDS[language])).toEqual([])
  })

  it.each(languages)('%s only uses letters from its own keyboard', (language) => {
    const bad = Object.values(WORDS[language])
      .flat()
      .filter((word) => checkOwnWord(word, ALPHABETS[language]) !== null)
    expect(bad).toEqual([])
  })

  it('keeps each theme about the same size in both languages', () => {
    for (const theme of THEMES) {
      const sizes = [WORDS.uk[theme].length, WORDS.en[theme].length]
      expect(Math.min(...sizes) / Math.max(...sizes)).toBeGreaterThan(0.8)
    }
  })
})
