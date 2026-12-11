import type { Language } from '../../../i18n/language'
import type { WordList } from '../crocodile'
import { enWords } from './en'
import { ukWords } from './uk'

export const WORDS: Readonly<Record<Language, WordList>> = { uk: ukWords, en: enWords }
