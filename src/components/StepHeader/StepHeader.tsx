import { useTranslation } from 'react-i18next'
import { Icon } from '../Icon/Icon'
import styles from './StepHeader.module.css'

interface StepHeaderProps {
  title: string
  onBack: () => void
  /** Where this screen sits in the setup, shown as dots and "Step 1 of 3". */
  step?: { current: number; total: number }
}

/** Back button, screen title and setup progress. */
export function StepHeader({ title, onBack, step }: StepHeaderProps) {
  const { t } = useTranslation()
  return (
    <header className={styles.header}>
      <div className={styles.row}>
        <button type="button" className={styles.back} aria-label={t('ui.back')} onClick={onBack}>
          <Icon name="back" />
        </button>
        {step && (
          <span className={styles.count}>
            {t('ui.step', { current: step.current, total: step.total })}
          </span>
        )}
      </div>
      {step && (
        <span className={styles.dots} aria-hidden="true">
          {Array.from({ length: step.total }, (_, index) => (
            <span key={index} className={index < step.current ? styles.on : undefined} />
          ))}
        </span>
      )}
      <h1 className={styles.title}>{title}</h1>
    </header>
  )
}
