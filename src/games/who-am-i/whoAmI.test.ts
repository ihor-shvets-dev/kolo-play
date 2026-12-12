import { describe, expect, it } from 'vitest'
import {
  addResult,
  checkSetup,
  countGuessed,
  dealDeck,
  defaultSettings,
  fastResult,
  formatTime,
  markUsed,
  nextGuesser,
  parseCustom,
  replaceLastResult,
  toggleAnswer,
  toggleTopic,
  totals,
  wordAt,
  wordPool,
  type Settings,
  type WordLists,
} from './whoAmI'

const lists: WordLists = {
  animals: ['Cat', 'Dog'],
  food: ['Pizza', 'Cat'],
  things: ['Key'],
  jobs: [],
  heroes: [],
  famous: [],
  sports: [],
  countries: [],
}
const settings = (patch: Partial<Settings>): Settings => ({ ...defaultSettings, ...patch })
const first = () => 0

describe('who am I rules', () => {
  it('splits own words on commas, semicolons and new lines', () => {
    expect(parseCustom('Grandma,  our   cat ;\nGrandma\n\n, The cottage')).toEqual([
      'Grandma',
      'our cat',
      'The cottage',
    ])
  })

  it('builds one pool from the chosen topics without duplicates', () => {
    const chosen = settings({ topics: ['animals', 'food', 'custom'], custom: 'Dog, Grandma' })
    expect(wordPool(chosen, lists)).toEqual(['Cat', 'Dog', 'Pizza', 'Grandma'])
  })

  it('keeps topics in their usual order when toggled', () => {
    const chosen = toggleTopic(settings({ topics: ['food'] }), 'animals')
    expect(chosen.topics).toEqual(['animals', 'food'])
    expect(toggleTopic(chosen, 'food').topics).toEqual(['animals'])
  })

  it('explains why a round cannot start', () => {
    expect(checkSetup(settings({ topics: [] }), lists)).toBe('noTopics')
    expect(checkSetup(settings({ topics: ['custom'], custom: ' , ' }), lists)).toBe('noWords')
    expect(checkSetup(settings({ topics: ['jobs', 'things'] }), lists)).toBeNull()
  })

  it('deals unseen words first and only repeats once the pool is played', () => {
    const pool = ['Cat', 'Dog', 'Pizza', 'Key']
    const deck = dealDeck(pool, ['Dog', 'Key', 'Elsewhere'], first)
    expect(deck.slice(0, 2).sort()).toEqual(['Cat', 'Pizza'])
    expect(deck.slice(2).sort()).toEqual(['Dog', 'Key'])
    expect(wordAt(deck, 5)).toBe(deck[1])
  })

  it('remembers shown words, newest last', () => {
    expect(markUsed(['Cat', 'Dog'], ['Dog', 'Key'])).toEqual(['Cat', 'Dog', 'Key'])
  })

  it('lets the guesser fix answers after the round', () => {
    const answers = [
      { word: 'Cat', guessed: true },
      { word: 'Dog', guessed: false },
    ]
    const fixed = toggleAnswer(answers, 1)
    expect(countGuessed(fixed)).toBe(2)
    expect(answers[1]?.guessed).toBe(false)

    const board = addResult([], fastResult(settings({ name: 'Ira' }), answers))
    expect(replaceLastResult(board, fastResult(settings({ name: 'Ira' }), fixed))).toEqual([
      { mode: 'fast', name: 'Ira', duration: 60, guessed: 2 },
    ])
  })

  it('formats times as minutes and seconds', () => {
    expect(formatTime(0)).toBe('0:00')
    expect(formatTime(65_900)).toBe('1:05')
  })
})

describe('scores per player', () => {
  it('adds fast words and yes/no hits per player, with yes/no time as a tie-break', () => {
    const board = [
      { mode: 'fast' as const, name: 'Оля', duration: 60, guessed: 4 },
      { mode: 'yesNo' as const, name: 'Петро', word: 'Кіт', guessed: true, ms: 30_000 },
      { mode: 'yesNo' as const, name: 'Оля', word: 'Пес', guessed: false, ms: 90_000 },
      { mode: 'yesNo' as const, name: 'Петро', word: 'Ключ', guessed: true, ms: 15_000 },
    ]
    expect(totals(board)).toEqual([
      { name: 'Оля', score: 4, time: 0, rounds: 2 },
      { name: 'Петро', score: 2, time: 45_000, rounds: 2 },
    ])
  })

  it('passes the phone round the table', () => {
    const names = ['Оля', 'Петро', 'Іра']
    expect(nextGuesser(names, 'Оля')).toBe('Петро')
    expect(nextGuesser(names, 'Іра')).toBe('Оля')
    expect(nextGuesser(names, 'Хтось')).toBe('Оля')
  })
})
