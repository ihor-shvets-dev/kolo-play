import { useTranslation } from 'react-i18next'
import { SUPPORTED_LANGUAGES } from '../../i18n'
import styles from './LanguageSwitcher.module.css'

const SHORT_LABELS = { uk: 'УКР', en: 'EN' } as const

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()

  return (
    <fieldset className={styles.switcher}>
      <legend className={styles.legend}>{t('language.label')}</legend>
      {SUPPORTED_LANGUAGES.map((language) => (
        <button
          key={language}
          type="button"
          className={styles.option}
          aria-pressed={i18n.resolvedLanguage === language}
          aria-label={t(`language.${language}`)}
          lang={language}
          onClick={() => void i18n.changeLanguage(language)}
        >
          {SHORT_LABELS[language]}
        </button>
      ))}
    </fieldset>
  )
}
