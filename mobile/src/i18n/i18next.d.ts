import 'i18next'
import type { en } from '@shared/i18n/locales/en'

// Makes `t('...')` keys type-checked against the shared English strings.
declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof en }
  }
}
