import type { QuestionText } from './bank'

/** Shorthand for writing question texts compactly in the locale files. */
export function q(text: string, unit = '', fact?: string): QuestionText {
  return fact === undefined ? { text, unit } : { text, unit, fact }
}
