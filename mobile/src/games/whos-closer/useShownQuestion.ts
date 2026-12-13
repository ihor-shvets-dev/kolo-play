import { useTranslation } from 'react-i18next'
import { CATEGORY_EMOJI, QUESTION_BANK } from '@shared/games/whos-closer/questions/bank'
import { enQuestions } from '@shared/games/whos-closer/questions/en'
import { ukQuestions } from '@shared/games/whos-closer/questions/uk'
import type { RoundQuestion } from '@shared/games/whos-closer/whosCloser'
import { useLanguage } from '@/i18n/useLanguage'

const TEXTS = { uk: ukQuestions, en: enQuestions } as const

/** The current question in the UI language, ready to show. */
export function useShownQuestion(question: RoundQuestion | null) {
  const { t } = useTranslation()
  const locale = useLanguage()

  if (question === null || question.kind === 'own') {
    const text = question?.text ?? ''
    return {
      locale,
      text: text || t('whosCloser.author.readAloud'),
      unit: '',
      fact: '',
      category: `✍️ ${t('whosCloser.categories.names.own')}`,
      /** Own question read out loud instead of written down. */
      oral: text === '',
    }
  }

  const entry = QUESTION_BANK.find((candidate) => candidate.id === question.id)
  const words = TEXTS[locale][question.id]
  return {
    locale,
    text: words.text,
    unit: words.unit,
    fact: words.fact ?? '',
    category: entry
      ? `${CATEGORY_EMOJI[entry.category]} ${t(`whosCloser.categories.names.${entry.category}`)}`
      : '',
    oral: false,
  }
}
