import { describe, expect, it } from 'vitest'
import { findDuplicates } from '../../test/wordBank'
import { LOCATION_CATEGORIES, LOCATIONS } from './locations/bank'
import { enLocations } from './locations/en'
import { ukLocations } from './locations/uk'
import {
  cardLocation,
  categoryOf,
  deal,
  isSpy,
  locationPool,
  maxSpies,
  normalizeSettings,
  toggleCategory,
  defaultSettings,
} from './spy'

/** A predictable random source cycling through the given values. */
function sequence(...values: number[]) {
  let index = 0
  return () => values[index++ % values.length] ?? 0
}

describe('spy settings', () => {
  it('keeps spies a minority', () => {
    expect(maxSpies(3)).toBe(1)
    expect(maxSpies(5)).toBe(2)
    expect(maxSpies(6)).toBe(2)
    expect(maxSpies(20)).toBe(9)
  })

  it('clamps players and spies into range', () => {
    expect(normalizeSettings({ ...defaultSettings, players: 1, spies: 5, categories: [] })).toEqual(
      {
        mode: 'classic',
        players: 3,
        spies: 1,
        categories: [],
      },
    )
    expect(
      normalizeSettings({ ...defaultSettings, players: 99, spies: 0, categories: ['work'] }),
    ).toMatchObject({
      players: 20,
      spies: 1,
    })
  })

  it('toggles location categories', () => {
    const withTravel = toggleCategory(defaultSettings, 'travel')
    expect(withTravel.categories).toEqual(['classic', 'travel'])
    expect(toggleCategory(withTravel, 'classic').categories).toEqual(['travel'])
  })
})

describe('dealing', () => {
  it('picks a location from the chosen categories and the right number of spies', () => {
    const result = deal(
      { ...defaultSettings, players: 7, spies: 3, categories: ['travel'] },
      sequence(0.5, 0.1, 0.9),
    )

    expect(result).not.toBeNull()
    expect(LOCATIONS.travel).toContain(result?.location)
    expect(result?.spies).toHaveLength(3)
    expect(new Set(result?.spies).size).toBe(3)
  })

  it('gives every player a chance to be the spy', () => {
    const seen = new Set<number>()
    for (let i = 0; i < 200; i++) {
      const result = deal({ ...defaultSettings, players: 4 }, Math.random)
      result?.spies.forEach((spy) => seen.add(spy))
    }
    expect([...seen].sort()).toEqual([0, 1, 2, 3])
  })

  it('cannot deal without a category', () => {
    expect(deal({ ...defaultSettings, categories: [] })).toBeNull()
  })

  it('tells spies apart from everyone else', () => {
    const result = deal(defaultSettings, sequence(0))
    if (!result) throw new Error('expected a deal')
    const spy = result.spies[0] ?? -1
    expect(isSpy(result, spy)).toBe(true)
    expect(isSpy(result, (spy + 1) % result.players)).toBe(false)
    expect(cardLocation(result, spy)).toBeNull()
    expect(cardLocation(result, (spy + 1) % result.players)).toBe(result.location)
  })

  it('gives hidden spies one wrong location from the same category', () => {
    const settings = {
      mode: 'hidden' as const,
      players: 7,
      spies: 2,
      categories: LOCATION_CATEGORIES,
    }
    for (let i = 0; i < 200; i++) {
      const result = deal(settings, Math.random)
      if (!result?.decoy) throw new Error('expected a deal with a wrong location')
      expect(result.decoy).not.toBe(result.location)
      expect(categoryOf(result.decoy)).toBe(categoryOf(result.location))
      for (let player = 0; player < result.players; player++) {
        expect(cardLocation(result, player)).toBe(
          isSpy(result, player) ? result.decoy : result.location,
        )
      }
    }
  })
})

describe('locations', () => {
  it('has unique ids across categories', () => {
    const all = locationPool(LOCATION_CATEGORIES)
    expect(new Set(all).size).toBe(all.length)
  })

  it('finds the category of a location', () => {
    expect(categoryOf('marshrutka')).toBe('ukrainian')
  })

  it('has a name for every location in every language', () => {
    for (const names of [ukLocations, enLocations]) {
      for (const id of locationPool(LOCATION_CATEGORIES)) {
        expect(names[id].length).toBeGreaterThan(0)
      }
    }
  })

  it('offers enough locations in every category for several rounds', () => {
    for (const category of LOCATION_CATEGORIES) {
      expect(LOCATIONS[category].length).toBeGreaterThanOrEqual(14)
    }
  })

  it('offers at least 300 locations in all', () => {
    expect(locationPool(LOCATION_CATEGORIES).length).toBeGreaterThanOrEqual(300)
  })

  it('never gives two locations the same name', () => {
    for (const names of [ukLocations, enLocations]) {
      expect(findDuplicates({ all: Object.values(names) })).toEqual([])
    }
  })
})
