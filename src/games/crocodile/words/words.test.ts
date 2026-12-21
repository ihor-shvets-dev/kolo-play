import { describe, expect, it } from 'vitest'
import { findDuplicates } from '../../../test/wordBank'
import { LEVELS } from '../../shared/difficulty'
import { WORDS } from '.'

/** The infinitive endings («бігати», «мити руки», «сміятися») that plural nouns do not share. */
const UKRAINIAN_ACTION = /^[а-яіїєґʼ’]*([аяиіїу]ти|тися)(\s|$)/

describe('crocodile word lists', () => {
  it.each(Object.entries(WORDS))('%s offers at least 1000 words on every level', (_, words) => {
    for (const level of LEVELS) expect(words[level].length).toBeGreaterThanOrEqual(1000)
  })

  it.each(Object.entries(WORDS))('%s never repeats a word', (_, words) => {
    expect(findDuplicates(words)).toEqual([])
  })

  it('has no Ukrainian actions, only nouns', () => {
    const actions = Object.values(WORDS.uk)
      .flat()
      .filter((entry) => UKRAINIAN_ACTION.test(entry))
    expect(actions).toEqual([])
  })
})
