import { useTranslation } from 'react-i18next'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import styles from '../placeholder.module.css'

export function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <section className={styles.page}>
      <span className={styles.emoji} aria-hidden="true">
        🔥
      </span>
      <h1 className={styles.title}>{t('notFound.title')}</h1>
      <p className={styles.text}>{t('notFound.description')}</p>
      <LinkButton to="/">{t('notFound.backHome')}</LinkButton>
    </section>
  )
}
