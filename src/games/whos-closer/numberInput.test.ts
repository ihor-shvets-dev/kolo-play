import { describe, expect, it } from 'vitest'
import { formatInput, formatNumber, parseInput, pressKey, type PadKey } from './numberInput'

const type = (...keys: PadKey[]) => keys.reduce(pressKey, '')

describe('number pad', () => {
  it('types digits, a decimal point and a sign', () => {
    expect(type('1', '2', '.', '5')).toBe('12.5')
    expect(type('.', '5')).toBe('0.5')
    expect(type('1', '±')).toBe('-1')
    expect(type('1', '±', '±')).toBe('1')
  })

  it('ignores a second decimal point and a leading zero', () => {
    expect(type('1', '.', '2', '.')).toBe('1.2')
    expect(type('0', '7')).toBe('7')
    expect(type('±', '0', '7')).toBe('-7')
  })

  it('erases the last character', () => {
    expect(type('1', '2', '⌫')).toBe('1')
    expect(type('⌫')).toBe('')
  })

  it('stops at 14 digits', () => {
    const long = type(...Array<PadKey>(20).fill('9'))
    expect(long).toHaveLength(14)
  })

  it('parses only when a digit has been typed', () => {
    expect(parseInput('')).toBeNull()
    expect(parseInput('-')).toBeNull()
    expect(parseInput('-12.5')).toBe(-12.5)
    expect(parseInput('3.')).toBe(3)
  })

  it('formats typed input for each locale', () => {
    expect(formatInput('-1234567.5', 'en')).toBe('−1,234,567.5')
    expect(formatInput('1234.', 'uk')).toBe('1\u00a0234,')
  })

  it('formats typed input without formatToParts, which the phone app engine lacks', () => {
    const original = Intl.NumberFormat.prototype.formatToParts
    Reflect.deleteProperty(Intl.NumberFormat.prototype, 'formatToParts')
    try {
      expect(formatInput('1234.5', 'uk')).toBe('1\u00a0234,5')
    } finally {
      Intl.NumberFormat.prototype.formatToParts = original
    }
  })

  it('formats final numbers with a real minus sign', () => {
    expect(formatNumber(-273.15, 'en')).toBe('−273.15')
    expect(formatNumber(299792, 'en')).toBe('299,792')
  })
})
