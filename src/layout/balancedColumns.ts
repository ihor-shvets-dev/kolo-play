/**
 * How many columns a grid of `count` tiles should have so its rows look balanced:
 * full rows where possible, otherwise the last row as full as it can be, and never
 * taller than it is wide. 9 → 3 (3×3), 8 → 4 (2×4), 30 → 6 (5×6), 7 → 4 (4 + 3).
 *
 * `maxColumns` is how many tiles fit side by side on this screen.
 */
export function balancedColumns(count: number, maxColumns: number): number {
  const max = Math.max(1, Math.floor(maxColumns))
  if (count <= 1) return 1
  if (count <= max && count <= 3) return count
  const from = Math.min(max, Math.ceil(Math.sqrt(count)))
  let best = from
  let bestEmpty = Infinity
  for (let columns = from; columns <= max; columns++) {
    const empty = Math.ceil(count / columns) * columns - count
    // Ties go to fewer columns: closer to a square.
    if (empty < bestEmpty) {
      best = columns
      bestEmpty = empty
    }
  }
  return best
}
