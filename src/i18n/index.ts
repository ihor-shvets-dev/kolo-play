import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { DEFAULT_LANGUAGE, detectLanguage, isSupportedLanguage, saveLanguage } from './language'
import { en } from './locales/en'
import { uk } from './locales/uk'

export const resources = {
  uk: { translation: uk },
  en: { translation: en },
} as const

void i18n.use(initReactI18next).init({
  resources,
  lng: detectLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false }, // React already escapes rendered values.
})

i18n.on('languageChanged', (language) => {
  if (!isSupportedLanguage(language)) return
  saveLanguage(language)
  document.documentElement.lang = language
})
document.documentElement.lang = i18n.language

export { i18n }
export { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES, type Language } from './language'
