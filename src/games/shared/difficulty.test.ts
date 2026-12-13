import { describe, expect, it } from 'vitest'
import { isDifficulty, levelOf, wordPool, type WordList } from './difficulty'

const words: WordList = { easy: ['кіт'], medium: ['маяк'], hard: ['карма', 'дедлайн'] }

describe('difficulty', () => {
  it('draws from one level, or from all of them in a mix', () => {
    expect(wordPool(words, 'medium')).toEqual(['маяк'])
    expect(wordPool(words, 'mix')).toEqual(['кіт', 'маяк', 'карма', 'дедлайн'])
  })

  it('knows which level a word is from', () => {
    expect(levelOf(words, 'карма')).toBe('hard')
    expect(levelOf(words, 'слон')).toBeNull()
  })

  it('accepts only known difficulties', () => {
    expect(isDifficulty('mix')).toBe(true)
    expect(isDifficulty('extreme')).toBe(false)
  })
})
