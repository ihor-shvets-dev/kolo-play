import 'i18next'
import type { en } from './locales/en'

// Makes `t('...')` keys type-checked and autocompleted.
declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof en }
  }
}
