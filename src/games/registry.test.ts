import { describe, expect, it } from 'vitest'
import { GAMES, GAME_IDS, gamesByDevice } from './registry'

describe('gamesByDevice', () => {
  it('puts phone games first, then desktop, then either', () => {
    expect(gamesByDevice().map(({ device }) => device)).toEqual(['phone', 'desktop', 'any'])
  })

  it('lists every game exactly once, in catalogue order', () => {
    const ids = gamesByDevice().flatMap(({ games }) => games.map((game) => game.id))

    expect(ids).toEqual(GAMES.map((game) => game.id))
    expect(ids).toEqual([...GAME_IDS])
  })
})
