import { useTranslation } from 'react-i18next'
import { CATEGORY_EMOJI, QUESTION_BANK } from '../../games/whos-closer/questions/bank'
import { enQuestions } from '../../games/whos-closer/questions/en'
import { ukQuestions } from '../../games/whos-closer/questions/uk'
import type { RoundQuestion } from '../../games/whos-closer/whosCloser'
import { DEFAULT_LANGUAGE, isSupportedLanguage, type Language } from '../../i18n/language'

const TEXTS = { uk: ukQuestions, en: enQuestions } as const

export interface ShownQuestion {
  text: string
  unit: string
  fact: string
  category: string
  /** Own question that was read out loud instead of written down. */
  oral: boolean
}

/** The current question in the UI language, ready to show. */
export function useShownQuestion(
  question: RoundQuestion | null,
): ShownQuestion & { locale: Language } {
  const { t, i18n } = useTranslation()
  const locale = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE

  if (question === null || question.kind === 'own') {
    const text = question?.text ?? ''
    return {
      locale,
      text: text || t('whosCloser.author.readAloud'),
      unit: '',
      fact: '',
      category: `✍️ ${t('whosCloser.categories.names.own')}`,
      oral: text === '',
    }
  }

  const entry = QUESTION_BANK.find((candidate) => candidate.id === question.id)
  const words = TEXTS[locale][question.id]
  const category = entry
    ? `${CATEGORY_EMOJI[entry.category]} ${t(`whosCloser.categories.names.${entry.category}`)}`
    : ''
  return {
    locale,
    text: words.text,
    unit: words.unit,
    fact: words.fact ?? '',
    category,
    oral: false,
  }
}
