import type { Language } from '../../../i18n/language'
import type { QuestionBank } from '../wouldYouRather'
import { enQuestions } from './en'
import { ukQuestions } from './uk'

export const QUESTIONS: Readonly<Record<Language, QuestionBank>> = {
  uk: ukQuestions,
  en: enQuestions,
}
