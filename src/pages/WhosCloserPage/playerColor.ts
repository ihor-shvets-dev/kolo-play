/** Each player keeps one colour all game, from the `--player-N` tokens. */
export function playerColor(index: number): string {
  return `var(--player-${(index % 12) + 1})`
}
