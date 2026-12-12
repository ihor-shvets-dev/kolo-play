import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './HowToPlay.module.css'

export interface RuleStep {
  title?: ReactNode
  text: ReactNode
}

interface HowToPlayProps {
  steps: readonly RuleStep[]
  /** Open on first view, for games whose rules are short. */
  defaultOpen?: boolean
  /** Extra content under the steps, such as a points table. */
  children?: ReactNode
}

/** "How to play": the rules as numbered steps, folded away until asked for. */
export function HowToPlay({ steps, defaultOpen = false, children }: HowToPlayProps) {
  const { t } = useTranslation()
  return (
    <details className={styles.rules} open={defaultOpen}>
      <summary className={styles.title}>{t('ui.howToPlay')}</summary>
      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <li key={index}>
            {step.title && <strong>{step.title}</strong>}
            <span>{step.text}</span>
          </li>
        ))}
      </ol>
      {children}
    </details>
  )
}
