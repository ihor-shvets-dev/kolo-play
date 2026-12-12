/**
 * Helpers for testing word banks: a word list is only fun when it is big,
 * has no repeats, and offers the same categories in every language.
 */

/** Lower case, one kind of apostrophe and single spaces, so near-copies count as repeats. */
export function normalizeEntry(entry: string | readonly string[]): string {
  const text = typeof entry === 'string' ? entry : entry.join(' | ')
  return text
    .toLocaleLowerCase()
    .replace(/[’ʼ'`‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

/** Entries that appear more than once across all categories of one bank. */
export function findDuplicates(
  bank: Readonly<Record<string, readonly (string | readonly string[])[]>>,
): string[] {
  const seen = new Set<string>()
  const repeats = new Set<string>()
  for (const entries of Object.values(bank)) {
    for (const entry of entries) {
      const key = normalizeEntry(entry)
      if (seen.has(key)) repeats.add(key)
      seen.add(key)
    }
  }
  return [...repeats]
}
