import type { Language } from '../../../i18n/language'
import type { WordBank } from '../guessTheWord'
import { enWords } from './en'
import { ukWords } from './uk'

export const WORDS: Readonly<Record<Language, WordBank>> = { uk: ukWords, en: enWords }
