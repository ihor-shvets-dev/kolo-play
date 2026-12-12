import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { FullscreenButton } from '../FullscreenButton/FullscreenButton'
import { LanguageSwitcher } from '../LanguageSwitcher/LanguageSwitcher'
import styles from './AppHeader.module.css'

export function AppHeader() {
  const { t } = useTranslation()

  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand}>
        <img src="/favicon.svg" alt="" width={36} height={36} className={styles.logo} />
        <span>{t('app.name')}</span>
      </Link>
      <div className={styles.tools}>
        <LanguageSwitcher />
        <FullscreenButton />
      </div>
    </header>
  )
}
