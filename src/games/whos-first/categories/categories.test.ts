import { describe, expect, it } from 'vitest'
import { findDuplicates } from '../../../test/wordBank'
import { CATEGORIES } from './bank'
import { CATEGORY_NAMES } from '.'

describe("who's first categories", () => {
  it('offers at least 300 categories', () => {
    expect(CATEGORIES.length).toBeGreaterThanOrEqual(300)
  })

  it('has unique ids', () => {
    const ids = CATEGORIES.map((category) => category.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(Object.entries(CATEGORY_NAMES))(
    '%s never gives two categories the same name',
    (_, names) => {
      expect(findDuplicates({ all: Object.values(names) })).toEqual([])
    },
  )
})
