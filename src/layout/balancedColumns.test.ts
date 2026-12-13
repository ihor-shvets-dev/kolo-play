import { describe, expect, it } from 'vitest'
import { balancedColumns } from './balancedColumns'

describe('balancedColumns', () => {
  it.each([
    [9, 6, 3],
    [8, 6, 4],
    [30, 6, 6],
    [12, 6, 4],
    [10, 6, 5],
    [7, 6, 4],
    [16, 6, 4],
    [3, 6, 3],
    [2, 6, 2],
    [1, 6, 1],
  ])('%i tiles, up to %i a row → %i columns', (count, max, expected) => {
    expect(balancedColumns(count, max)).toBe(expected)
  })

  it('never goes over what fits on the screen', () => {
    expect(balancedColumns(9, 2)).toBe(2)
    expect(balancedColumns(30, 4)).toBe(4)
    expect(balancedColumns(5, 1)).toBe(1)
  })
})
