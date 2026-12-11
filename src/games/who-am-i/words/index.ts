import type { Language } from '../../../i18n/language'
import type { WordLists } from '../whoAmI'
import { enWords } from './en'
import { ukWords } from './uk'

export const WORDS: Readonly<Record<Language, WordLists>> = { uk: ukWords, en: enWords }
