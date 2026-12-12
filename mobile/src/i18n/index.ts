// Gives React Native a synchronous `localStorage` backed by SQLite, so the
// shared storage helpers (language, game progress) work unchanged.
import 'expo-sqlite/localStorage/install'

import i18n from 'i18next'
import { getLocales } from 'expo-localization'
import { initReactI18next } from 'react-i18next'
import {
  DEFAULT_LANGUAGE,
  detectLanguage,
  isSupportedLanguage,
  saveLanguage,
} from '@shared/i18n/language'
import { en } from '@shared/i18n/locales/en'
import { uk } from '@shared/i18n/locales/uk'

/** The same strings as the web app: one source of truth for every platform. */
const resources = {
  uk: { translation: uk },
  en: { translation: en },
} as const

const deviceLanguages = getLocales().map((locale) => locale.languageTag)

void i18n.use(initReactI18next).init({
  resources,
  lng: detectLanguage(globalThis.localStorage, deviceLanguages),
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false }, // React Native renders plain text, nothing to escape.
})

i18n.on('languageChanged', (language) => {
  if (isSupportedLanguage(language)) saveLanguage(language)
})

export { i18n }
