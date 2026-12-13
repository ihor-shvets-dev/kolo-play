/** A real minus sign, and a plus for gains when `signed` is set. */
export function formatScore(score: number, signed = false): string {
  if (score < 0) return `−${-score}`
  return signed && score > 0 ? `+${score}` : String(score)
}
