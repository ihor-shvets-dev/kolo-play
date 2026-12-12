/** Each team keeps one colour all game, from the `--player-N` tokens. */
export function teamColor(color: number): string {
  return `var(--player-${color + 1})`
}
