import { useTranslation } from 'react-i18next'
import { DEFAULT_LANGUAGE, isSupportedLanguage, type Language } from '@shared/i18n/language'

/** The current UI language, which also picks each game's word lists. */
export function useLanguage(): Language {
  const { i18n } = useTranslation()
  return isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
}
