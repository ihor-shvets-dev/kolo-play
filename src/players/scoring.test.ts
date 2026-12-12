import { describe, expect, it } from 'vitest'
import { addPoint, newScoreboard, outcome, parseScoreboard, standings, winners } from './scoring'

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

  it('keeps a scoreboard', () => {
    const board = addPoint(addPoint(newScoreboard(['Ann', 'Bo']), 1), 1)
    expect(board).toEqual([
      { name: 'Ann', score: 0 },
      { name: 'Bo', score: 2 },
    ])
  })

  it('reads back only a valid saved scoreboard', () => {
    const board = newScoreboard(['Ann', 'Bo'])
    expect(parseScoreboard(JSON.parse(JSON.stringify(board)), 2)).toEqual(board)
    expect(parseScoreboard(board, 3)).toBeNull()
    expect(
      parseScoreboard(
        [
          { name: 'Ann', score: 1.5 },
          { name: 'Bo', score: 0 },
        ],
        2,
      ),
    ).toBeNull()
    expect(parseScoreboard('nope', 2)).toBeNull()
  })
})
