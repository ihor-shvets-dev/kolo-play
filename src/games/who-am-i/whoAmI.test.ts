import { describe, expect, it } from 'vitest'
import {
  addTurn,
  checkSetup,
  currentGuesser,
  currentLap,
  dealDeck,
  defaultSettings,
  finishedLap,
  formatTime,
  isOver,
  lapWinner,
  markUsed,
  matchScores,
  parseCustom,
  rematch,
  scoreboard,
  startMatch,
  toggleTopic,
  wordAt,
  wordPool,
  type Match,
  type Settings,
  type TurnResult,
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

  it('formats times as minutes and seconds', () => {
    expect(formatTime(0)).toBe('0:00')
    expect(formatTime(65_900)).toBe('1:05')
  })
})

const play = (match: Match, turns: TurnResult[], random: () => number = first) =>
  turns.reduce((current, turn) => addTurn(current, turn, random), match)
const hit = (ms: number): TurnResult => ({ word: 'Кіт', guessed: true, ms })
const miss: TurnResult = { word: 'Пес', guessed: false, ms: 90_000 }

describe('a game to the target', () => {
  const names = ['Оля', 'Петро', 'Іра']

  it('starts with a random player and goes round the table', () => {
    const match = startMatch(names, 3, false, () => 0.5)
    expect(match.players).toEqual(names)
    expect(currentGuesser(match)).toBe('Петро')

    const later = play(match, [hit(60_000), hit(60_000), hit(60_000), hit(60_000)])
    expect(currentGuesser(later)).toBe('Іра')
    expect(currentLap(later)).toBe(2)
  })

  it('shuffles the order every lap when asked to', () => {
    const match = startMatch(names, 3, true, first)
    expect([...match.order].sort()).toEqual([0, 1, 2])
    const lap = play(match, [miss, miss], () => 0.5)
    expect(lap.order).toEqual(match.order)
    const next = play(lap, [miss], first)
    expect(next.turns.map((turn) => turn.player)).toEqual(match.order)
    expect(next.order).not.toEqual(match.order)
    expect([...next.order].sort()).toEqual([0, 1, 2])
  })

  it('gives the point to the fastest guesser of each lap', () => {
    const lap = play(startMatch(names, 3, false, first), [hit(40_000), hit(25_000), miss]).turns
    expect(lapWinner(lap)).toBe(1)
    expect(lapWinner(lap.map((turn) => ({ ...turn, guessed: false })))).toBeNull()

    const match = play(startMatch(names, 3, false, first), [
      hit(40_000),
      hit(25_000),
      miss,
      miss,
      miss,
      miss,
      hit(50_000),
    ])
    expect(matchScores(match)).toEqual([0, 1, 0])
    expect(scoreboard(match)[1]).toEqual({ name: 'Петро', score: 1 })
    expect(finishedLap(match)).toBeNull()
  })

  it('scores the player who guessed, whatever their place in the lap', () => {
    const match = play(
      startMatch(names, 3, false, () => 0.5),
      [miss, hit(9_000), miss],
    )
    expect(finishedLap(match)?.map((turn) => turn.player)).toEqual([1, 2, 0])
    expect(matchScores(match)).toEqual([0, 0, 1])
  })

  it('ends at the end of the lap in which someone reaches the target', () => {
    let match = play(startMatch(names, 1, false, first), [hit(9_000), miss])
    expect(isOver(match)).toBe(false)
    match = play(match, [hit(5_000)])
    expect(finishedLap(match)).toHaveLength(3)
    expect(isOver(match)).toBe(true)
    expect(matchScores(match)).toEqual([0, 0, 1])
  })

  it('plays again with the same players and settings from zero', () => {
    const match = play(startMatch(names, 5, false, first), [hit(1000)])
    const again = rematch(match, () => 0.9)
    expect(again).toMatchObject({ target: 5, shuffleOrder: false, turns: [] })
    expect(again.players).toEqual(names)
    expect(currentGuesser(again)).toBe('Іра')
  })
})
