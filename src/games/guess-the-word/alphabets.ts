import type { Language } from '../../i18n/language'
import type { Alphabet } from './guessTheWord'

/** Letters and keyboard rows. Ukrainian follows the iPhone layout, with Ґ at the end, as in the prototype. */
export const ALPHABETS: Readonly<Record<Language, Alphabet>> = {
  uk: {
    letters: [...'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ'],
    rows: ['ЙЦУКЕНГШЩЗХЇ', 'ФІВАПРОЛДЖЄ', 'ЯЧСМИТЬБЮҐ'],
  },
  en: {
    letters: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],
    rows: ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'],
  },
}

/**
 * Physical keys on a laptop mapped to Ukrainian letters, so players can type
 * on the keyboard without switching their system layout.
 */
export const UKRAINIAN_KEYS: Readonly<Record<string, string>> = {
  KeyQ: 'Й',
  KeyW: 'Ц',
  KeyE: 'У',
  KeyR: 'К',
  KeyT: 'Е',
  KeyY: 'Н',
  KeyU: 'Г',
  KeyI: 'Ш',
  KeyO: 'Щ',
  KeyP: 'З',
  BracketLeft: 'Х',
  BracketRight: 'Ї',
  KeyA: 'Ф',
  KeyS: 'І',
  KeyD: 'В',
  KeyF: 'А',
  KeyG: 'П',
  KeyH: 'Р',
  KeyJ: 'О',
  KeyK: 'Л',
  KeyL: 'Д',
  Semicolon: 'Ж',
  Quote: 'Є',
  KeyZ: 'Я',
  KeyX: 'Ч',
  KeyC: 'С',
  KeyV: 'М',
  KeyB: 'И',
  KeyN: 'Т',
  KeyM: 'Ь',
  Comma: 'Б',
  Period: 'Ю',
  Backslash: 'Ґ',
}
