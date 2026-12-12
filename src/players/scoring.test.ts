import { describe, expect, it } from 'vitest'
import { outcome, standings, winners } from './scoring'

const scores = (...values: number[]) => values.map((score) => ({ score }))

describe('scoring', () => {
  it('ranks by score, sharing places on a tie', () => {
    expect(standings(scores(3, 5, 3, 1))).toEqual([
      { player: 1, place: 1 },
      { player: 0, place: 2 },
      { player: 2, place: 2 },
      { player: 3, place: 4 },
    ])
  })

  it('breaks a tie on the faster time when both players have one', () => {
    const players = [
      { score: 2, time: 9000 },
      { score: 2, time: 4000 },
      { score: 1, time: 1000 },
    ]
    expect(standings(players).map((standing) => standing.player)).toEqual([1, 0, 2])
    expect(winners(players)).toEqual([1])
  })

  it('names one winner, a draw, or nobody', () => {
    expect(outcome(scores(4, 2))).toBe('win')
    expect(winners(scores(4, 2, 4))).toEqual([0, 2])
    expect(outcome(scores(4, 2, 4))).toBe('draw')
    expect(winners(scores(0, 0))).toEqual([])
    expect(outcome(scores(0, -1))).toBe('noPoints')
  })
})
