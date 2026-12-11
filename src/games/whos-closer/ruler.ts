/**
 * Lays out the answers on the reveal screen's number line: where each mark
 * sits (as a percentage) and how high to stack marks that would overlap.
 */
export interface RulerMark {
  id: number
  value: number
}

export interface PlacedMark extends RulerMark {
  /** 0–100, from the left edge. */
  position: number
  /** 0 on the line; each level stacks one mark higher. */
  level: number
}

export interface RulerLayout {
  goal: number
  marks: PlacedMark[]
}

/** Marks closer than this (in % of the width) are stacked. */
const OVERLAP = 7

export function layoutRuler(
  marks: readonly RulerMark[],
  correct: number,
  padding = 0.06,
): RulerLayout {
  const values = [...marks.map((mark) => mark.value), correct]
  let low = Math.min(...values)
  let high = Math.max(...values)
  if (low === high) {
    low -= 1
    high += 1
  }
  const pad = (high - low) * padding
  low -= pad
  high += pad
  const position = (value: number) => ((value - low) / (high - low)) * 100

  const placed: PlacedMark[] = []
  for (const mark of [...marks].sort((a, b) => a.value - b.value)) {
    const x = position(mark.value)
    let level = 0
    while (
      placed.some((other) => other.level === level && Math.abs(other.position - x) < OVERLAP)
    ) {
      level++
    }
    placed.push({ ...mark, position: x, level })
  }
  return { goal: position(correct), marks: placed }
}
