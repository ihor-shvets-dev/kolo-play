import { describe, expect, it } from 'vitest'
import { layoutRuler } from './ruler'

describe('ruler layout', () => {
  it('spreads answers and the correct value across the line', () => {
    const layout = layoutRuler(
      [
        { id: 0, value: 0 },
        { id: 1, value: 100 },
      ],
      50,
      0,
    )
    expect(layout.goal).toBe(50)
    expect(layout.marks.map((mark) => mark.position)).toEqual([0, 100])
  })

  it('stacks marks that would overlap', () => {
    const layout = layoutRuler(
      [
        { id: 0, value: 10 },
        { id: 1, value: 10 },
        { id: 2, value: 90 },
      ],
      50,
    )
    expect(layout.marks.map((mark) => mark.level)).toEqual([0, 1, 0])
  })

  it('handles every value being the same', () => {
    const layout = layoutRuler([{ id: 0, value: 5 }], 5, 0)
    expect(layout.goal).toBe(50)
    expect(layout.marks[0]?.position).toBe(50)
  })
})
