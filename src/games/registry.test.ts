import { describe, expect, it } from 'vitest'
import { DESKTOP_FIRST, GAMES, GAME_IDS, gamesByDevice } from './registry'

describe('gamesByDevice', () => {
  it('puts phone games first, then games for either device', () => {
    expect(gamesByDevice().map(({ device }) => device)).toEqual(['phone', 'any'])
  })

  it('puts games for either device first on a computer', () => {
    expect(gamesByDevice(DESKTOP_FIRST).map(({ device }) => device)).toEqual(['any', 'phone'])
  })

  it('lists every game exactly once, in catalogue order', () => {
    const ids = gamesByDevice().flatMap(({ games }) => games.map((game) => game.id))

    expect(ids).toEqual(GAMES.map((game) => game.id))
    expect(ids).toEqual([...GAME_IDS])
  })
})
