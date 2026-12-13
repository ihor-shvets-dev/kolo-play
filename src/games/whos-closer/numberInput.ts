/**
 * The on-screen number pad. The typed value is kept as a plain string such as
 * "-12.5" so every keystroke is easy to reason about and to show as typed.
 */
export type PadKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | '±' | '⌫'

const MAX_DIGITS = 14

export function pressKey(input: string, key: PadKey): string {
  switch (key) {
    case '⌫':
      return input.slice(0, -1)
    case '±':
      return input.startsWith('-') ? input.slice(1) : `-${input}`
    case '.':
      if (input.includes('.')) return input
      return /\d$/.test(input) ? `${input}.` : `${input}0.`
    default: {
      if (input.replace(/\D/g, '').length >= MAX_DIGITS) return input
      // Replace a lone leading zero instead of typing "007".
      if (input.replace('-', '') === '0') return input.replace(/0$/, key)
      return input + key
    }
  }
}

/** The typed number, or null while nothing valid has been typed yet. */
export function parseInput(input: string): number | null {
  if (!/\d/.test(input)) return null
  const value = Number(input)
  return Number.isFinite(value) ? value : null
}

/**
 * The locale's thousands and decimal signs, read from a formatted sample.
 * Not `formatToParts`: Hermes, the React Native engine, doesn't have it.
 */
function separators(locale: string): { group: string; decimal: string } {
  const sample = new Intl.NumberFormat(locale).format(1234.5)
  const match = /^1(\D*)234(\D)5$/.exec(sample)
  return { group: match?.[1] ?? ',', decimal: match?.[2] ?? '.' }
}

/** Groups thousands and uses the locale's decimal sign, keeping what the player typed. */
export function formatInput(input: string, locale: string): string {
  if (input === '') return ''
  const negative = input.startsWith('-')
  const [whole = '', fraction] = input.replace('-', '').split('.')
  const { group, decimal } = separators(locale)
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, group)
  return `${negative ? '−' : ''}${grouped}${fraction === undefined ? '' : decimal + fraction}`
}

/** Formats a final answer for display, with up to six decimals. */
export function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 6 }).format(value).replace('-', '−')
}
