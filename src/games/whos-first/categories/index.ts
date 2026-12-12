import type { Language } from '../../../i18n/language'
import type { CategoryNames } from './bank'
import { enCategories } from './en'
import { ukCategories } from './uk'

export const CATEGORY_NAMES: Readonly<Record<Language, CategoryNames>> = {
  uk: ukCategories,
  en: enCategories,
}
