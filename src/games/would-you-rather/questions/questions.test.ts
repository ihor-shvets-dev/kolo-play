import { describe, expect, it } from 'vitest'
import { findDuplicates } from '../../../test/wordBank'
import { CATEGORIES } from '../wouldYouRather'
import { QUESTIONS } from '.'

describe('would you rather questions', () => {
  it.each(Object.entries(QUESTIONS))(
    '%s offers every category with plenty of questions',
    (_, bank) => {
      expect(Object.keys(bank).sort()).toEqual([...CATEGORIES].sort())
      for (const category of CATEGORIES) expect(bank[category].length).toBeGreaterThanOrEqual(25)
    },
  )

  it.each(Object.entries(QUESTIONS))('%s never repeats a question', (_, bank) => {
    expect(findDuplicates(bank)).toEqual([])
  })

  it.each(Object.entries(QUESTIONS))('%s always offers two different options', (_, bank) => {
    for (const [a, b] of Object.values(bank).flat()) {
      expect(a.trim()).not.toBe('')
      expect(a).not.toBe(b)
    }
  })

  it('asks the same number of questions in both languages', () => {
    for (const category of CATEGORIES) {
      expect(QUESTIONS.uk[category].length).toBe(QUESTIONS.en[category].length)
    }
  })
})
