import { describe, expect, it } from 'vitest'
import {
  addTurn,
  checkSetup,
  countGuessed,
  currentGuesser,
  currentLap,
  dealDeck,
  defaultSettings,
  fastTurn,
  finishedLap,
  formatTime,
  isOver,
  lapWinner,
  markUsed,
  matchScores,
  parseCustom,
  rematch,
  replaceLastTurn,
  scoreboard,
  startMatch,
  toggleAnswer,
  toggleTopic,
  wordAt,
  wordPool,
  type Match,
  type Settings,
  type Turn,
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

    expect(fastTurn(fixed, 60)).toEqual({ guessed: 2, ms: 60_000 })
  })

  it('formats times as minutes and seconds', () => {
    expect(formatTime(0)).toBe('0:00')
    expect(formatTime(65_900)).toBe('1:05')
  })
})

const play = (match: Match, turns: Turn[]) => turns.reduce(addTurn, match)
const hit = (ms: number): Turn => ({ guessed: 1, ms })
const miss: Turn = { guessed: 0, ms: 90_000 }

describe('a game to the target', () => {
  const names = ['Оля', 'Петро', 'Іра']

  it('starts with a random player and goes round the table', () => {
    const match = startMatch(names, 'fast', 10, () => 0.5)
    expect(match.players).toEqual(['Петро', 'Іра', 'Оля'])
    expect(currentGuesser(match)).toBe('Петро')

    const later = play(match, [hit(60_000), hit(60_000), hit(60_000), hit(60_000)])
    expect(currentGuesser(later)).toBe('Іра')
    expect(currentLap(later)).toBe(2)
  })

  it('counts every word guessed against the clock', () => {
    const match = play(startMatch(names, 'fast', 10, first), [
      { guessed: 4, ms: 60_000 },
      { guessed: 6, ms: 60_000 },
      { guessed: 2, ms: 60_000 },
      { guessed: 3, ms: 60_000 },
    ])
    expect(matchScores(match)).toEqual([7, 6, 2])
    expect(scoreboard(match)[0]).toEqual({ name: 'Оля', score: 7 })
  })

  it('lets the guesser fix the newest turn', () => {
    const match = play(startMatch(names, 'fast', 10, first), [{ guessed: 4, ms: 60_000 }])
    expect(matchScores(replaceLastTurn(match, { guessed: 5, ms: 60_000 }))).toEqual([5, 0, 0])
  })

  it('gives yes or no points to the fastest guesser of each lap', () => {
    expect(lapWinner([hit(40_000), hit(25_000), miss])).toBe(1)
    expect(lapWinner([miss, miss])).toBeNull()

    const match = play(startMatch(names, 'yesNo', 3, first), [
      hit(40_000),
      hit(25_000),
      miss,
      miss,
      miss,
      miss,
      hit(50_000),
    ])
    expect(matchScores(match)).toEqual([0, 1, 0])
    expect(finishedLap(match)).toBeNull()
  })

  it('ends at the end of the lap in which someone reaches the target', () => {
    let match = play(startMatch(names, 'fast', 10, first), [{ guessed: 11, ms: 60_000 }])
    expect(isOver(match)).toBe(false)
    match = play(match, [
      { guessed: 12, ms: 60_000 },
      { guessed: 1, ms: 60_000 },
    ])
    expect(finishedLap(match)).toHaveLength(3)
    expect(isOver(match)).toBe(true)
    expect(matchScores(match)).toEqual([11, 12, 1])
  })

  it('plays again with the same players from zero', () => {
    const match = play(startMatch(names, 'yesNo', 5, first), [hit(1000)])
    const again = rematch(match, () => 0.9)
    expect(again).toMatchObject({ mode: 'yesNo', target: 5, turns: [] })
    expect(again.players).toEqual(['Іра', 'Оля', 'Петро'])
  })
})
